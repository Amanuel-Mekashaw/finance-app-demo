package com.financesmsapp.sms;

import android.content.Context;
import android.database.sqlite.SQLiteDatabase;
import android.database.sqlite.SQLiteOpenHelper;

class SmsDbHelper extends SQLiteOpenHelper {
  static final String DB_NAME = "finance_sms.db";
  static final int DB_VERSION = 1;

  SmsDbHelper(Context context) {
    super(context, DB_NAME, null, DB_VERSION);
  }

  @Override
  public void onCreate(SQLiteDatabase db) {
    db.execSQL(
      "CREATE TABLE IF NOT EXISTS messages (" +
      "sms_id INTEGER PRIMARY KEY," +
      "address TEXT," +
      "body TEXT," +
      "date_ms INTEGER," +
      "type INTEGER," +
      "thread_id INTEGER," +
      "parsed INTEGER DEFAULT 0" +
      ")"
    );

    db.execSQL(
      "CREATE TABLE IF NOT EXISTS transactions (" +
      "id INTEGER PRIMARY KEY AUTOINCREMENT," +
      "sms_id INTEGER UNIQUE," +
      "provider TEXT," +
      "direction TEXT," +
      "amount REAL," +
      "fee REAL," +
      "vat REAL," +
      "balance REAL," +
      "currency TEXT," +
      "confidence REAL," +
      "date_ms INTEGER," +
      "body TEXT" +
      ")"
    );

    db.execSQL(
      "CREATE TABLE IF NOT EXISTS meta (" +
      "key TEXT PRIMARY KEY," +
      "value TEXT" +
      ")"
    );

    db.execSQL("CREATE INDEX IF NOT EXISTS idx_messages_date ON messages(date_ms)");
    db.execSQL("CREATE INDEX IF NOT EXISTS idx_txn_date ON transactions(date_ms)");
  }

  @Override
  public void onUpgrade(SQLiteDatabase db, int oldVersion, int newVersion) {
    // No-op for v1
  }
}
