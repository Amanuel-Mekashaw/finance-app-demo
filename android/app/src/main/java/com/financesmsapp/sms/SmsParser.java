package com.financesmsapp.sms;

import java.util.regex.Matcher;
import java.util.regex.Pattern;

class SmsParser {
  static class Txn {
    String provider;
    String direction;
    Double amount;
    Double fee;
    Double vat;
    Double balance;
    String currency;
    double confidence;
  }

  private static final String[][] PROVIDER_PATTERNS = new String[][]{
    {"telebirr", "tele\\s*birr", "\\btelebirr\\b"},
    {"cbe birr", "cbe\\s*birr", "\\bcbebirr\\b"},
    {"amole", "\\bamole\\b"},
    {"m-birr", "m-?birr", "\\bm\\s*birr\\b"},
    {"hello cash", "hello\\s*cash", "\\bhellocash\\b"},
    {"e-birr", "\\bebirr\\b", "e-?birr"},
    {"yene pay", "yene\\s*pay", "\\byenepay\\b"},
    {"arifpay", "\\barifpay\\b"},
    {"mpesa", "m-?pesa", "\\bmpesa\\b"},
    {"cbe", "\\bcbe\\b", "commercial\\s+bank\\s+of\\s+ethiopia"},
    {"dashen bank", "dashen\\s*bank", "\\bdashenbank\\b", "db\\s*superapp"},
    {"awash bank", "awash\\s*bank"},
    {"bank of abyssinia", "bank\\s+of\\s+abyssinia", "abyssinia\\s*bank"},
    {"hibret bank", "hibret\\s*bank", "\\bhibretbank\\b"},
    {"nib bank", "\\bnib\\b", "nib\\s*bank"}
  };

  private static final Pattern AMOUNT_RE = Pattern.compile("(?i)(etb|birr|br)\\s*(\\d{1,3}(?:,\\d{3})*(?:\\.\\d+)?|\\d+(?:\\.\\d+)?)");
  private static final Pattern NUM_RE = Pattern.compile("\\d{1,3}(?:,\\d{3})*(?:\\.\\d+)?|\\d+(?:\\.\\d+)?");

  private static final String[] DEBIT_HINTS = new String[]{
    "debited", "debit", "cash withdraw", "withdrawal", "transfer to", "paid", "payment", "purchase", "pos", "top up", "bill payment"
  };

  private static final String[] CREDIT_HINTS = new String[]{
    "credited", "credit", "received", "transfer from", "deposit"
  };

  private static final String[] BALANCE_HINTS = new String[]{
    "current balance", "available balance", "balance is", "balance:"
  };

  private static final String[] FEE_HINTS = new String[]{
    "service charge", "service fee", " charge", " fee"
  };

  private static final String[] VAT_HINTS = new String[]{
    " vat"
  };

  private static final String[] BODY_FINANCIAL_HINTS = new String[]{
    "debited", "debit", "withdrawal", "transfer", "credited", "received", "balance", "fee", "vat", "etb", "birr", "br"
  };

  static Txn parse(String address, String body) {
    if (body == null) body = "";
    String provider = detectProvider(address, body);
    if (provider == null && !isFinancialBody(body)) {
      return null;
    }
    if (provider == null) {
      provider = isAlphaSender(address) ? address.trim() : "shortcode";
    }

    Txn txn = new Txn();
    txn.provider = provider;
    txn.direction = detectDirection(body);
    txn.amount = pickAmount(body);
    txn.fee = extractFee(body);
    txn.vat = extractVat(body);
    txn.balance = extractBalance(body);
    txn.currency = "ETB";
    txn.confidence = confidence(txn.provider, txn.direction, txn.amount);
    return txn;
  }

  private static String normalize(String text) {
    return text == null ? "" : text.trim().toLowerCase();
  }

  private static String detectProvider(String address, String body) {
    String addr = normalize(address);
    String txt = normalize(body);
    for (String[] row : PROVIDER_PATTERNS) {
      String label = row[0];
      for (int i = 1; i < row.length; i++) {
        Pattern p = Pattern.compile(row[i], Pattern.CASE_INSENSITIVE);
        if (p.matcher(addr).find() || p.matcher(txt).find()) {
          return label;
        }
      }
    }
    return null;
  }

  private static boolean isFinancialBody(String body) {
    String txt = normalize(body);
    for (String hint : BODY_FINANCIAL_HINTS) {
      if (txt.contains(hint)) return true;
    }
    return false;
  }

  private static boolean isAlphaSender(String address) {
    if (address == null || address.trim().isEmpty()) return false;
    return !address.matches("\\+?\\d+");
  }

  private static String detectDirection(String body) {
    String txt = normalize(body);
    for (String hint : DEBIT_HINTS) {
      if (txt.contains(hint)) return "debit";
    }
    for (String hint : CREDIT_HINTS) {
      if (txt.contains(hint)) return "credit";
    }
    return "unknown";
  }

  private static Double pickAmount(String body) {
    Matcher m = AMOUNT_RE.matcher(body);
    if (m.find()) {
      return parseNumber(m.group(2));
    }
    String lower = body.toLowerCase();
    if (lower.contains("etb") || lower.contains("birr") || lower.contains("br")) {
      Matcher n = NUM_RE.matcher(body);
      if (n.find()) return parseNumber(n.group(0));
    }
    return null;
  }

  private static Double extractBalance(String body) {
    String txt = normalize(body);
    for (String hint : BALANCE_HINTS) {
      int idx = txt.indexOf(hint);
      if (idx >= 0) {
        Matcher n = NUM_RE.matcher(body.substring(idx));
        if (n.find()) return parseNumber(n.group(0));
      }
    }
    return null;
  }

  private static Double extractFee(String body) {
    String txt = normalize(body);
    for (String hint : FEE_HINTS) {
      int idx = txt.indexOf(hint);
      if (idx >= 0) {
        Matcher n = NUM_RE.matcher(body.substring(idx));
        if (n.find()) return parseNumber(n.group(0));
      }
    }
    return null;
  }

  private static Double extractVat(String body) {
    String txt = normalize(body);
    for (String hint : VAT_HINTS) {
      int idx = txt.indexOf(hint);
      if (idx >= 0) {
        Matcher n = NUM_RE.matcher(body.substring(idx));
        if (n.find()) return parseNumber(n.group(0));
      }
    }
    return null;
  }

  private static Double parseNumber(String raw) {
    try {
      return Double.parseDouble(raw.replace(",", ""));
    } catch (Exception e) {
      return null;
    }
  }

  private static double confidence(String provider, String direction, Double amount) {
    double score = 0.0;
    if (provider != null) score += 0.45;
    if (!"unknown".equals(direction)) score += 0.35;
    if (amount != null) score += 0.2;
    return Math.round(score * 100.0) / 100.0;
  }
}
