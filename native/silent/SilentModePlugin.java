package app.waqt24;

import android.content.Context;
import android.content.Intent;
import android.provider.Settings;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import org.json.JSONObject;

/**
 * Waqt24: puts the phone on vibrate (or silent, with Do Not Disturb access) during the prayer windows the
 * web app sends, and restores the earlier ringer mode afterwards. The alarms live in SilentReceiver, so they
 * fire with the app closed; the windows are also kept in SharedPreferences to survive a reboot.
 * JS: Capacitor.Plugins.SilentMode.schedule({ windows:[{start, end}], mode:'vibrate'|'silent' }), cancelAll(),
 *     status() -> { dnd, exact }, openDndSettings(), refreshNext() (next-prayer ongoing notification).
 */
@CapacitorPlugin(name = "SilentMode")
public class SilentModePlugin extends Plugin {

    @PluginMethod
    public void schedule(PluginCall call) {
        try {
            JSArray arr = call.getArray("windows");
            String mode = call.getString("mode", "vibrate");
            Context ctx = getContext();
            long[][] w = new long[arr == null ? 0 : arr.length()][2];
            for (int i = 0; i < w.length; i++) {
                JSONObject o = arr.getJSONObject(i);
                w[i][0] = o.getLong("start");
                w[i][1] = o.getLong("end");
            }
            SilentReceiver.saveAndSchedule(ctx, w, mode);
            JSObject ret = new JSObject();
            ret.put("count", w.length);
            call.resolve(ret);
        } catch (Exception e) {
            call.reject("schedule failed: " + e.getMessage());
        }
    }

    @PluginMethod
    public void cancelAll(PluginCall call) {
        SilentReceiver.saveAndSchedule(getContext(), new long[0][2], "vibrate");
        call.resolve();
    }

    @PluginMethod
    public void status(PluginCall call) {
        Context ctx = getContext();
        JSObject ret = new JSObject();
        ret.put("dnd", SilentReceiver.hasDnd(ctx));
        ret.put("exact", SilentReceiver.canExact(ctx));
        call.resolve(ret);
    }

    /** redraw the optional "next prayer" ongoing notification (and plan its next refresh) from the saved times */
    @PluginMethod
    public void refreshNext(PluginCall call) {
        Context ctx = getContext();
        NextPrayerWidget.ongoing(ctx);
        NextPrayerWidget.scheduleNext(ctx);
        call.resolve();
    }

    @PluginMethod
    public void openDndSettings(PluginCall call) {
        try {
            Intent i = new Intent(Settings.ACTION_NOTIFICATION_POLICY_ACCESS_SETTINGS);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(i);
            call.resolve();
        } catch (Exception e) {
            call.reject("cannot open settings");
        }
    }
}
