package app.waqt24;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

/** Replaces the generated MainActivity so the app's own SilentMode plugin is registered with Capacitor. */
public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(SilentModePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
