package app.waqt24;

import android.app.AlarmManager;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioManager;
import android.os.Build;

import org.json.JSONArray;

/** Alarm receiver for the prayer silent windows (see SilentModePlugin). Also re-arms them after a reboot. */
public class SilentReceiver extends BroadcastReceiver {
    static final String PREFS = "waqt24_silent";
    static final String ACT_START = "app.waqt24.SILENT_START";
    static final String ACT_END = "app.waqt24.SILENT_END";
    static final int BASE = 47000;

    @Override
    public void onReceive(Context ctx, Intent intent) {
        String a = intent.getAction();
        if (a == null) return;
        if (Intent.ACTION_BOOT_COMPLETED.equals(a) || "android.intent.action.MY_PACKAGE_REPLACED".equals(a)) {
            rearm(ctx);
            return;
        }
        SharedPreferences p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        AudioManager am = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);
        if (am == null) return;
        if (ACT_START.equals(a)) {
            int cur = am.getRingerMode();
            if (cur != AudioManager.RINGER_MODE_NORMAL) {
                // already quiet by the person's own choice: leave it, and do not restore anything later
                p.edit().putBoolean("active", false).apply();
                return;
            }
            int target = AudioManager.RINGER_MODE_VIBRATE;
            if ("silent".equals(p.getString("mode", "vibrate")) && hasDnd(ctx)) target = AudioManager.RINGER_MODE_SILENT;
            try {
                am.setRingerMode(target);
            } catch (SecurityException e) {
                target = AudioManager.RINGER_MODE_VIBRATE;
                try { am.setRingerMode(target); } catch (SecurityException e2) { return; }
            }
            p.edit().putBoolean("active", true).putInt("prev", cur).putInt("set", target).apply();
        } else if (ACT_END.equals(a)) {
            if (!p.getBoolean("active", false)) return;
            int set = p.getInt("set", -1);
            int prev = p.getInt("prev", AudioManager.RINGER_MODE_NORMAL);
            // restore only if the person has not changed the sound themselves in between
            if (am.getRingerMode() == set) {
                try { am.setRingerMode(prev); } catch (SecurityException e) { /* nothing more we can do */ }
            }
            p.edit().putBoolean("active", false).apply();
        }
    }

    static boolean hasDnd(Context ctx) {
        if (Build.VERSION.SDK_INT < 23) return true;
        NotificationManager nm = (NotificationManager) ctx.getSystemService(Context.NOTIFICATION_SERVICE);
        return nm != null && nm.isNotificationPolicyAccessGranted();
    }

    static boolean canExact(Context ctx) {
        if (Build.VERSION.SDK_INT < 31) return true;
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        return am != null && am.canScheduleExactAlarms();
    }

    private static PendingIntent pi(Context ctx, String action, int code) {
        Intent i = new Intent(ctx, SilentReceiver.class).setAction(action);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getBroadcast(ctx, code, i, flags);
    }

    private static void at(AlarmManager am, Context ctx, long when, PendingIntent p) {
        if (canExact(ctx) && Build.VERSION.SDK_INT >= 23) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when, p);
        else if (Build.VERSION.SDK_INT >= 23) am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, when, p);
        else am.setExact(AlarmManager.RTC_WAKEUP, when, p);
    }

    /** Cancels the earlier windows, stores the new ones and arms an alarm for each start and end. */
    static void saveAndSchedule(Context ctx, long[][] w, String mode) {
        SharedPreferences p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        AlarmManager am = (AlarmManager) ctx.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        int old = p.getInt("count", 0);
        for (int i = 0; i < old; i++) {
            am.cancel(pi(ctx, ACT_START, BASE + i * 2));
            am.cancel(pi(ctx, ACT_END, BASE + i * 2 + 1));
        }
        JSONArray store = new JSONArray();
        long now = System.currentTimeMillis();
        int n = 0;
        for (long[] x : w) {
            if (x[1] <= now || n >= 120) continue;
            try { store.put(new JSONArray().put(x[0]).put(x[1])); } catch (Exception e) { continue; }
            at(am, ctx, Math.max(x[0], now + 1000), pi(ctx, ACT_START, BASE + n * 2));
            at(am, ctx, x[1], pi(ctx, ACT_END, BASE + n * 2 + 1));
            n++;
        }
        p.edit().putInt("count", n).putString("mode", mode).putString("windows", store.toString()).apply();
    }

    private static void rearm(Context ctx) {
        SharedPreferences p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        try {
            JSONArray a = new JSONArray(p.getString("windows", "[]"));
            long[][] w = new long[a.length()][2];
            for (int i = 0; i < a.length(); i++) { w[i][0] = a.getJSONArray(i).getLong(0); w[i][1] = a.getJSONArray(i).getLong(1); }
            saveAndSchedule(ctx, w, p.getString("mode", "vibrate"));
        } catch (Exception e) { /* nothing stored */ }
    }
}
