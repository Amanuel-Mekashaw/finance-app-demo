package com.financesmsapp.sms;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.database.Cursor;
import android.database.sqlite.SQLiteDatabase;
import android.net.Uri;
import android.provider.Telephony;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.WritableArray;
import com.facebook.react.bridge.WritableMap;

class SmsSyncModule extends ReactContextBaseJavaModule {
  private final ReactApplicationContext reactContext;
  private SmsDbHelper dbHelper;

  SmsSyncModule(ReactApplicationContext context) {
    super(context);
    this.reactContext = context;
  }

  @NonNull
  @Override
  public String getName() {
    return "SmsSyncModule";
  }

  @ReactMethod
  public void initialize(Promise promise) {
    try {
      if (dbHelper == null) {
        dbHelper = new SmsDbHelper(reactContext);
      }
      dbHelper.getWritableDatabase();
      promise.resolve(null);
    } catch (Exception e) {
      promise.reject("init_failed", e);
    }
  }

  @ReactMethod
  public void syncSms(Promise promise) {
    try {
      SQLiteDatabase db = dbHelper.getWritableDatabase();
      long lastSync = getLastSync(db);
      ContentResolver resolver = reactContext.getContentResolver();
      Uri uri = Telephony.Sms.CONTENT_URI;
      String[] projection = new String[]{"_id", "address", "body", "date", "type", "thread_id"};
      String selection = lastSync > 0 ? "date > ?" : null;
      String[] selectionArgs = lastSync > 0 ? new String[]{String.valueOf(lastSync)} : null;

      Cursor cursor = resolver.query(uri, projection, selection, selectionArgs, "date ASC");
      int newMessages = 0;
      long maxDate = lastSync;
      if (cursor != null) {
        while (cursor.moveToNext()) {
          long smsId = cursor.getLong(0);
          String address = cursor.getString(1);
          String body = cursor.getString(2);
          long dateMs = cursor.getLong(3);
          int type = cursor.getInt(4);
          long threadId = cursor.getLong(5);

          ContentValues values = new ContentValues();
          values.put("sms_id", smsId);
          values.put("address", address);
          values.put("body", body);
          values.put("date_ms", dateMs);
          values.put("type", type);
          values.put("thread_id", threadId);
          values.put("parsed", 0);

          long inserted = db.insertWithOnConflict("messages", null, values, SQLiteDatabase.CONFLICT_IGNORE);
          if (inserted != -1) {
            newMessages++;
          }
          if (dateMs > maxDate) maxDate = dateMs;
        }
        cursor.close();
      }

      int newTransactions = parseUnparsed(db);
      if (maxDate > lastSync) setLastSync(db, maxDate);

      WritableMap res = Arguments.createMap();
      res.putInt("newMessages", newMessages);
      res.putInt("newTransactions", newTransactions);
      res.putDouble("lastSyncMs", maxDate);
      promise.resolve(res);
    } catch (Exception e) {
      promise.reject("sync_failed", e);
    }
  }

  @ReactMethod
  public void getDashboard(int days, Promise promise) {
    try {
      SQLiteDatabase db = dbHelper.getReadableDatabase();
      WritableMap stats = buildStats(db);
      WritableArray daily = buildDailySeries(db, days);
      WritableArray providers = buildTopProviders(db);

      WritableMap res = Arguments.createMap();
      res.putMap("stats", stats);
      res.putArray("daily", daily);
      res.putArray("topProviders", providers);
      promise.resolve(res);
    } catch (Exception e) {
      promise.reject("dashboard_failed", e);
    }
  }

  @ReactMethod
  public void getTransactions(int limit, int offset, Promise promise) {
    try {
      SQLiteDatabase db = dbHelper.getReadableDatabase();
      String sql = "SELECT id, sms_id, provider, direction, amount, fee, vat, balance, currency, date_ms, body, confidence " +
        "FROM transactions ORDER BY date_ms DESC LIMIT ? OFFSET ?";
      Cursor c = db.rawQuery(sql, new String[]{String.valueOf(limit), String.valueOf(offset)});
      WritableArray arr = Arguments.createArray();
      while (c.moveToNext()) {
        WritableMap row = Arguments.createMap();
        row.putInt("id", c.getInt(0));
        row.putInt("smsId", c.getInt(1));
        row.putString("provider", c.getString(2));
        row.putString("direction", c.getString(3));
        if (c.isNull(4)) row.putNull("amount"); else row.putDouble("amount", c.getDouble(4));
        if (c.isNull(5)) row.putNull("fee"); else row.putDouble("fee", c.getDouble(5));
        if (c.isNull(6)) row.putNull("vat"); else row.putDouble("vat", c.getDouble(6));
        if (c.isNull(7)) row.putNull("balance"); else row.putDouble("balance", c.getDouble(7));
        row.putString("currency", c.getString(8));
        row.putDouble("dateMs", c.getDouble(9));
        row.putString("body", c.getString(10));
        row.putDouble("confidence", c.getDouble(11));
        arr.pushMap(row);
      }
      c.close();
      promise.resolve(arr);
    } catch (Exception e) {
      promise.reject("transactions_failed", e);
    }
  }

  @ReactMethod
  public void getProviders(Promise promise) {
    try {
      SQLiteDatabase db = dbHelper.getReadableDatabase();
      WritableArray providers = buildProviderSummary(db);
      promise.resolve(providers);
    } catch (Exception e) {
      promise.reject("providers_failed", e);
    }
  }

  @ReactMethod
  public void getMonthlySeries(int months, Promise promise) {
    try {
      SQLiteDatabase db = dbHelper.getReadableDatabase();
      WritableArray arr = buildMonthlySeries(db, months);
      promise.resolve(arr);
    } catch (Exception e) {
      promise.reject("series_failed", e);
    }
  }

  private int parseUnparsed(SQLiteDatabase db) {
    int newTransactions = 0;
    Cursor c = db.rawQuery("SELECT sms_id, address, body, date_ms FROM messages WHERE parsed = 0", null);
    while (c.moveToNext()) {
      long smsId = c.getLong(0);
      String address = c.getString(1);
      String body = c.getString(2);
      long dateMs = c.getLong(3);

      SmsParser.Txn txn = SmsParser.parse(address, body == null ? "" : body);
      ContentValues mark = new ContentValues();
      mark.put("parsed", 1);
      db.update("messages", mark, "sms_id = ?", new String[]{String.valueOf(smsId)});

      if (txn != null && txn.provider != null) {
        ContentValues values = new ContentValues();
        values.put("sms_id", smsId);
        values.put("provider", txn.provider);
        values.put("direction", txn.direction);
        if (txn.amount != null) values.put("amount", txn.amount);
        if (txn.fee != null) values.put("fee", txn.fee);
        if (txn.vat != null) values.put("vat", txn.vat);
        if (txn.balance != null) values.put("balance", txn.balance);
        values.put("currency", txn.currency);
        values.put("confidence", txn.confidence);
        values.put("date_ms", dateMs);
        values.put("body", body);
        long inserted = db.insertWithOnConflict("transactions", null, values, SQLiteDatabase.CONFLICT_IGNORE);
        if (inserted != -1) newTransactions++;
      }
    }
    c.close();
    return newTransactions;
  }

  private WritableMap buildStats(SQLiteDatabase db) {
    WritableMap stats = Arguments.createMap();
    WritableMap totals = Arguments.createMap();
    WritableMap counts = Arguments.createMap();

    Cursor t = db.rawQuery(
      "SELECT " +
      "SUM(CASE WHEN direction='debit' THEN amount ELSE 0 END), " +
      "SUM(CASE WHEN direction='credit' THEN amount ELSE 0 END), " +
      "SUM(COALESCE(fee,0)), " +
      "SUM(COALESCE(vat,0)) " +
      "FROM transactions", null);
    if (t.moveToFirst()) {
      double debit = t.isNull(0) ? 0 : t.getDouble(0);
      double credit = t.isNull(1) ? 0 : t.getDouble(1);
      double fees = t.isNull(2) ? 0 : t.getDouble(2);
      double vat = t.isNull(3) ? 0 : t.getDouble(3);
      totals.putDouble("debit", debit);
      totals.putDouble("credit", credit);
      totals.putDouble("fees", fees);
      totals.putDouble("vat", vat);
      totals.putDouble("net", credit - debit);
    }
    t.close();

    Cursor c = db.rawQuery(
      "SELECT " +
      "COUNT(*), " +
      "SUM(CASE WHEN direction='debit' THEN 1 ELSE 0 END), " +
      "SUM(CASE WHEN direction='credit' THEN 1 ELSE 0 END), " +
      "SUM(CASE WHEN direction='unknown' THEN 1 ELSE 0 END) " +
      "FROM transactions", null);
    if (c.moveToFirst()) {
      counts.putInt("transactions", c.getInt(0));
      counts.putInt("debit", c.getInt(1));
      counts.putInt("credit", c.getInt(2));
      counts.putInt("unknown", c.getInt(3));
    }
    c.close();

    WritableMap largest = null;
    Cursor l = db.rawQuery("SELECT amount, provider, direction, date_ms FROM transactions WHERE amount IS NOT NULL ORDER BY amount DESC LIMIT 1", null);
    if (l.moveToFirst()) {
      largest = Arguments.createMap();
      largest.putDouble("amount", l.getDouble(0));
      largest.putString("provider", l.getString(1));
      largest.putString("direction", l.getString(2));
      largest.putDouble("dateMs", l.getDouble(3));
    }
    l.close();

    WritableMap range = null;
    Cursor r = db.rawQuery("SELECT MIN(date_ms), MAX(date_ms) FROM transactions", null);
    if (r.moveToFirst() && !r.isNull(0) && !r.isNull(1)) {
      range = Arguments.createMap();
      range.putDouble("startMs", r.getDouble(0));
      range.putDouble("endMs", r.getDouble(1));
    }
    r.close();

    long lastSync = getLastSync(db);

    stats.putMap("totals", totals);
    stats.putMap("counts", counts);
    stats.putMap("largest", largest);
    stats.putMap("dateRange", range);
    stats.putDouble("lastSyncMs", lastSync);
    return stats;
  }

  private WritableArray buildDailySeries(SQLiteDatabase db, int days) {
    long since = System.currentTimeMillis() - (long) days * 24L * 60L * 60L * 1000L;
    String sql =
      "SELECT strftime('%Y-%m-%d', date_ms/1000, 'unixepoch') as period, " +
      "SUM(CASE WHEN direction='debit' THEN amount ELSE 0 END) as debit, " +
      "SUM(CASE WHEN direction='credit' THEN amount ELSE 0 END) as credit, " +
      "SUM(COALESCE(fee,0)) as fees, " +
      "SUM(COALESCE(vat,0)) as vat " +
      "FROM transactions WHERE date_ms >= ? GROUP BY period ORDER BY period ASC";
    Cursor c = db.rawQuery(sql, new String[]{String.valueOf(since)});
    WritableArray arr = Arguments.createArray();
    while (c.moveToNext()) {
      WritableMap row = Arguments.createMap();
      row.putString("period", c.getString(0));
      row.putDouble("debit", c.isNull(1) ? 0 : c.getDouble(1));
      row.putDouble("credit", c.isNull(2) ? 0 : c.getDouble(2));
      row.putDouble("fees", c.isNull(3) ? 0 : c.getDouble(3));
      row.putDouble("vat", c.isNull(4) ? 0 : c.getDouble(4));
      arr.pushMap(row);
    }
    c.close();
    return arr;
  }

  private WritableArray buildTopProviders(SQLiteDatabase db) {
    String sql =
      "SELECT provider, " +
      "SUM(CASE WHEN direction='debit' THEN amount ELSE 0 END) as debit, " +
      "SUM(CASE WHEN direction='credit' THEN amount ELSE 0 END) as credit, " +
      "SUM(COALESCE(fee,0)) as fees, " +
      "SUM(COALESCE(vat,0)) as vat, " +
      "COUNT(*) as count " +
      "FROM transactions GROUP BY provider ORDER BY (debit + credit) DESC LIMIT 6";
    Cursor c = db.rawQuery(sql, null);
    WritableArray arr = Arguments.createArray();
    while (c.moveToNext()) {
      WritableMap row = Arguments.createMap();
      row.putString("provider", c.getString(0));
      row.putDouble("debit", c.isNull(1) ? 0 : c.getDouble(1));
      row.putDouble("credit", c.isNull(2) ? 0 : c.getDouble(2));
      row.putDouble("fees", c.isNull(3) ? 0 : c.getDouble(3));
      row.putDouble("vat", c.isNull(4) ? 0 : c.getDouble(4));
      row.putInt("count", c.getInt(5));
      arr.pushMap(row);
    }
    c.close();
    return arr;
  }

  private WritableArray buildProviderSummary(SQLiteDatabase db) {
    String sql =
      "SELECT provider, " +
      "SUM(CASE WHEN direction='debit' THEN amount ELSE 0 END) as debit, " +
      "SUM(CASE WHEN direction='credit' THEN amount ELSE 0 END) as credit, " +
      "SUM(COALESCE(fee,0)) as fees, " +
      "SUM(COALESCE(vat,0)) as vat, " +
      "COUNT(*) as count " +
      "FROM transactions GROUP BY provider ORDER BY provider ASC";
    Cursor c = db.rawQuery(sql, null);
    WritableArray arr = Arguments.createArray();
    while (c.moveToNext()) {
      WritableMap row = Arguments.createMap();
      row.putString("provider", c.getString(0));
      row.putDouble("debit", c.isNull(1) ? 0 : c.getDouble(1));
      row.putDouble("credit", c.isNull(2) ? 0 : c.getDouble(2));
      row.putDouble("fees", c.isNull(3) ? 0 : c.getDouble(3));
      row.putDouble("vat", c.isNull(4) ? 0 : c.getDouble(4));
      row.putInt("count", c.getInt(5));
      arr.pushMap(row);
    }
    c.close();
    return arr;
  }

  private WritableArray buildMonthlySeries(SQLiteDatabase db, int months) {
    long since = System.currentTimeMillis() - (long) months * 30L * 24L * 60L * 60L * 1000L;
    String sql =
      "SELECT strftime('%Y-%m', date_ms/1000, 'unixepoch') as period, " +
      "SUM(CASE WHEN direction='debit' THEN amount ELSE 0 END) as debit, " +
      "SUM(CASE WHEN direction='credit' THEN amount ELSE 0 END) as credit, " +
      "SUM(COALESCE(fee,0)) as fees, " +
      "SUM(COALESCE(vat,0)) as vat " +
      "FROM transactions WHERE date_ms >= ? GROUP BY period ORDER BY period ASC";
    Cursor c = db.rawQuery(sql, new String[]{String.valueOf(since)});
    WritableArray arr = Arguments.createArray();
    while (c.moveToNext()) {
      WritableMap row = Arguments.createMap();
      row.putString("period", c.getString(0));
      row.putDouble("debit", c.isNull(1) ? 0 : c.getDouble(1));
      row.putDouble("credit", c.isNull(2) ? 0 : c.getDouble(2));
      row.putDouble("fees", c.isNull(3) ? 0 : c.getDouble(3));
      row.putDouble("vat", c.isNull(4) ? 0 : c.getDouble(4));
      arr.pushMap(row);
    }
    c.close();
    return arr;
  }

  private long getLastSync(SQLiteDatabase db) {
    Cursor c = db.rawQuery("SELECT value FROM meta WHERE key = 'last_sync_ms'", null);
    long val = 0;
    if (c.moveToFirst()) {
      try {
        val = Long.parseLong(c.getString(0));
      } catch (Exception ignored) {
      }
    }
    c.close();
    return val;
  }

  private void setLastSync(SQLiteDatabase db, long ms) {
    ContentValues values = new ContentValues();
    values.put("key", "last_sync_ms");
    values.put("value", String.valueOf(ms));
    db.insertWithOnConflict("meta", null, values, SQLiteDatabase.CONFLICT_REPLACE);
  }
}
