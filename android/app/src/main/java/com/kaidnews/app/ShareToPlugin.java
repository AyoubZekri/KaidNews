package com.kaidnews.app;

import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;

import androidx.core.content.FileProvider;

import com.getcapacitor.JSArray;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.util.ArrayList;

import org.json.JSONObject;

/**
 * Sends a file (a picture, a PDF) straight to the app chosen in the app's own «إرسال إلى» menu: WhatsApp, Messenger,
 * Telegram or an email app, the receiver picked there. An app that is not installed: the phone's own share sheet.
 * send({ files: [{ data: base64, name, mime }], app: 'whatsapp' | 'messenger' | 'telegram' | 'email' })
 */
@CapacitorPlugin(name = "ShareTo")
public class ShareToPlugin extends Plugin {

    @PluginMethod
    public void send(PluginCall call) {
        String app = call.getString("app", "");
        JSArray files = call.getArray("files");
        if (files == null || files.length() == 0) {
            call.reject("no file");
            return;
        }
        try {
            File folder = new File(getContext().getCacheDir(), "share");
            if (!folder.exists() && !folder.mkdirs()) throw new Exception("no folder");
            ArrayList<Uri> uris = new ArrayList<>();
            String type = null;
            ClipData clip = null;
            for (int i = 0; i < files.length(); i++) {
                JSONObject f = files.getJSONObject(i);
                String name = f.optString("name", "file").replaceAll("[\\\\/:*?\"<>|]", "_");
                String mime = f.optString("mime", "application/octet-stream");
                File file = new File(folder, name);
                try (FileOutputStream out = new FileOutputStream(file)) {
                    out.write(Base64.decode(f.getString("data"), Base64.DEFAULT));
                }
                Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", file);
                uris.add(uri);
                // One kind for all («image/*» for pictures of different kinds, «*/*» for pictures and files)
                if (type == null) type = mime;
                else if (!type.equals(mime)) type = type.startsWith("image/") && mime.startsWith("image/") ? "image/*" : "*/*";
                if (clip == null) clip = ClipData.newRawUri(name, uri);
                else clip.addItem(new ClipData.Item(uri));
            }

            Intent send;
            if (uris.size() == 1) {
                send = new Intent(Intent.ACTION_SEND);
                send.putExtra(Intent.EXTRA_STREAM, uris.get(0));
            } else {
                send = new Intent(Intent.ACTION_SEND_MULTIPLE);
                send.putParcelableArrayListExtra(Intent.EXTRA_STREAM, uris);
            }
            send.setType(type);
            send.setClipData(clip);
            send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);

            String[] packages;
            switch (app) {
                case "whatsapp": packages = new String[] { "com.whatsapp", "com.whatsapp.w4b" }; break;
                case "messenger": packages = new String[] { "com.facebook.orca", "com.facebook.mlite" }; break;
                case "telegram": packages = new String[] { "org.telegram.messenger", "org.telegram.messenger.web", "org.thunderdog.challegram" }; break;
                default: packages = new String[0];
            }
            for (String p : packages) {
                try {
                    Intent to = new Intent(send).setPackage(p);
                    getContext().startActivity(to);
                    call.resolve();
                    return;
                } catch (ActivityNotFoundException ignored) {
                    // not installed: the next one
                }
            }
            if ("email".equals(app)) {
                // Only the email apps
                Intent mail = new Intent(send);
                mail.setSelector(new Intent(Intent.ACTION_SENDTO, Uri.parse("mailto:")));
                try {
                    getContext().startActivity(mail);
                    call.resolve();
                    return;
                } catch (ActivityNotFoundException ignored) {
                    // no email app: the share sheet
                }
            }
            Intent chooser = Intent.createChooser(send, "إرسال");
            chooser.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
            getContext().startActivity(chooser);
            call.resolve();
        } catch (Exception e) {
            call.reject(e.getMessage() == null ? "send failed" : e.getMessage());
        }
    }
}
