package android.content;
import android.net.Uri;
public class Intent {
    public static final String ACTION_VIEW = "android.intent.action.VIEW";
    public static final String CATEGORY_BROWSABLE = "android.intent.category.BROWSABLE";
    public static final int FLAG_ACTIVITY_NEW_TASK = 0x10000000;
    public final String action;
    public final Uri uri;
    public int flags;
    public String category;
    public Intent(String action, Uri uri) { this.action = action; this.uri = uri; }
    public Intent addCategory(String c) { category = c; return this; }
    public Intent addFlags(int f) { flags |= f; return this; }
}
