package com.kaidnews.app;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // The voice note: written and recorded at once, with Google's voice (see VoiceNotePlugin) — as OEO's
        registerPlugin(VoiceNotePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
