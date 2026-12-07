// Quick-add popup for the home screen widget's "+ ADD" button.
//
// Tapping it opens a small dialog (a see-through Android activity) with one text field and an
// ADD button. It does NOT start the React Native app. The activity saves the task as a small
// JSON file in the app's private files folder, then asks the home screen widgets to redraw.
// The redraw runs the widget task handler, which reads those files into the task store
// (src/features/tasks/quickAdd.ts). If the app is open, it does the same when it comes to the front.
//
// This plugin only writes native files. Run `npx expo prebuild` (or build with EAS) to apply it.

const { withAndroidManifest, withDangerousMod } = require("expo/config-plugins");
const fs = require("fs");
const path = require("path");

const ACTIVITY = "QuickAddActivity";
const SCHEME = "terminaldeck-quickadd"; // the widget's tap opens  terminaldeck-quickadd://new

// widgets that show tasks: they redraw after a quick add
const WIDGETS = ["TasksList", "TaskCountActive", "TaskCountP0", "AddTask"];

const KOTLIN = `package __PACKAGE__

import android.app.Activity
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.text.InputFilter
import android.text.InputType
import android.view.Gravity
import android.view.View
import android.view.inputmethod.EditorInfo
import android.view.inputmethod.InputMethodManager
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.TextView
import android.widget.Toast
import com.reactnativeandroidwidget.RNWidgetJsCommunication
import org.json.JSONObject
import java.io.File
import java.util.UUID

// A small dialog: one text field, ADD and CANCEL. No React Native, so it opens at once.
class ${ACTIVITY} : Activity() {

  private val bg = Color.parseColor("#0A1318")        // Colors.surface
  private val inset = Color.parseColor("#0B1C22")     // Colors.secondarySoft
  private val border = Color.parseColor("#12313A")    // Colors.border
  private val ink = Color.parseColor("#D7F6FB")       // Colors.textPrimary
  private val muted = Color.parseColor("#6C8F97")     // Colors.textSecondary
  private val cyan = Color.parseColor("#00E5FF")      // Colors.primary

  private lateinit var field: EditText

  private fun dp(v: Int): Int = (v * resources.displayMetrics.density).toInt()

  private fun box(fill: Int, stroke: Int): GradientDrawable =
    GradientDrawable().apply {
      setColor(fill)
      setStroke(dp(1), stroke)
    }

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)

    // dim backdrop: a tap outside the panel closes the dialog
    val root = FrameLayout(this).apply {
      setBackgroundColor(Color.parseColor("#B3000000"))
      setOnClickListener { finish() }
    }

    val panel = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      background = box(bg, border)
      isClickable = true // taps on the panel must not reach the backdrop
    }
    // the 2 dp cyan HUD line on top, like every Panel in the app
    panel.addView(View(this).apply { setBackgroundColor(Color.parseColor("#8000E5FF")) },
      LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, dp(2)))

    val body = LinearLayout(this).apply {
      orientation = LinearLayout.VERTICAL
      setPadding(dp(16), dp(14), dp(16), dp(16))
    }
    panel.addView(body, LinearLayout.LayoutParams(
      LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT))

    body.addView(TextView(this).apply {
      this.text = "// NEW TASK"
      setTextColor(Color.parseColor("#B300E5FF"))
      typeface = Typeface.MONOSPACE
      textSize = 11f
      letterSpacing = 0.25f
    })

    field = EditText(this).apply {
      hint = "> task"
      setHintTextColor(Color.parseColor("#3B5A63"))
      setTextColor(ink)
      typeface = Typeface.MONOSPACE
      textSize = 16f
      background = box(inset, border)
      setPadding(dp(12), dp(12), dp(12), dp(12))
      inputType = InputType.TYPE_CLASS_TEXT or InputType.TYPE_TEXT_FLAG_CAP_SENTENCES
      imeOptions = EditorInfo.IME_ACTION_DONE
      filters = arrayOf(InputFilter.LengthFilter(200))
      setOnEditorActionListener { _, actionId, _ ->
        if (actionId == EditorInfo.IME_ACTION_DONE) { submit(); true } else false
      }
    }
    body.addView(field, LinearLayout.LayoutParams(
      LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT
    ).apply { topMargin = dp(12) })

    val row = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
    row.addView(button("CANCEL", inset, border, muted) { finish() },
      LinearLayout.LayoutParams(0, dp(44), 1f).apply { rightMargin = dp(5) })
    row.addView(button("ADD TASK", cyan, cyan, Color.BLACK) { submit() },
      LinearLayout.LayoutParams(0, dp(44), 1f).apply { leftMargin = dp(5) })
    body.addView(row, LinearLayout.LayoutParams(
      LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT
    ).apply { topMargin = dp(12) })

    // near the top, so the keyboard never covers it (the window does not resize on newer Android)
    val params = FrameLayout.LayoutParams(
      FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.WRAP_CONTENT,
      Gravity.TOP
    ).apply {
      leftMargin = dp(20)
      rightMargin = dp(20)
      topMargin = (resources.displayMetrics.heightPixels * 0.14f).toInt()
    }
    root.addView(panel, params)
    setContentView(root)

    field.requestFocus()
    field.postDelayed({
      val imm = getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager
      imm.showSoftInput(field, InputMethodManager.SHOW_IMPLICIT)
    }, 150)
  }

  private fun button(label: String, fill: Int, stroke: Int, color: Int, onClick: () -> Unit): TextView =
    TextView(this).apply {
      this.text = label
      setTextColor(color)
      typeface = Typeface.create(Typeface.MONOSPACE, Typeface.BOLD)
      textSize = 12f
      letterSpacing = 0.15f
      gravity = Gravity.CENTER
      background = box(fill, stroke)
      setOnClickListener { onClick() }
    }

  private fun submit() {
    val name = field.text.toString().trim()
    if (name.isEmpty()) {
      Toast.makeText(this, "Type a task first", Toast.LENGTH_SHORT).show()
      return
    }
    try {
      // one small file per task. It is written under a temporary name and renamed when complete,
      // so the app can never read a half-written task
      val dir = File(filesDir, "quick-add")
      dir.mkdirs()
      val id = System.currentTimeMillis().toString(36) + "-" + UUID.randomUUID().toString().take(8)
      val json = JSONObject().put("id", id).put("taskName", name).put("createdAt", System.currentTimeMillis())
      val tmp = File(dir, "$id.tmp")
      tmp.writeText(json.toString())
      if (!tmp.renameTo(File(dir, "$id.json"))) {
        tmp.delete()
        throw IllegalStateException("rename failed")
      }
    } catch (e: Exception) {
      Toast.makeText(this, "Couldn't save the task", Toast.LENGTH_LONG).show()
      return
    }

    // redraw the task widgets: that also loads the new task into the app's data (see quickAdd.ts)
    for (widget in listOf(${WIDGETS.map((w) => `"${w}"`).join(", ")})) {
      try {
        RNWidgetJsCommunication.requestWidgetUpdate(applicationContext, widget)
      } catch (e: Throwable) {
        // no such widget on the home screen: nothing to redraw
      }
    }
    Toast.makeText(this, "Task added", Toast.LENGTH_SHORT).show()
    finish()
  }
}
`;

module.exports = function withQuickAdd(config) {
  // 1. the Kotlin file
  config = withDangerousMod(config, [
    "android",
    async (cfg) => {
      const pkg = cfg.android && cfg.android.package;
      if (!pkg) throw new Error("withQuickAdd: set expo.android.package in app.json");
      const dir = path.join(
        cfg.modRequest.platformProjectRoot,
        "app/src/main/java",
        ...pkg.split("."),
      );
      fs.mkdirSync(dir, { recursive: true });
      fs.writeFileSync(
        path.join(dir, `${ACTIVITY}.kt`),
        KOTLIN.replace(/__PACKAGE__/g, pkg),
      );
      return cfg;
    },
  ]);

  // 2. the manifest entry
  config = withAndroidManifest(config, (cfg) => {
    const pkg = cfg.android && cfg.android.package;
    const app = cfg.modResults.manifest.application[0];
    const name = `${pkg}.${ACTIVITY}`;
    app.activity = (app.activity || []).filter((a) => a.$["android:name"] !== name);
    app.activity.push({
      $: {
        "android:name": name,
        "android:exported": "true", // needed for the widget's link to reach it
        "android:theme": "@android:style/Theme.Translucent.NoTitleBar",
        // its own task, not the app's: opening the dialog must not bring the app to the front
        "android:taskAffinity": "",
        "android:excludeFromRecents": "true",
        "android:launchMode": "singleTask",
        "android:windowSoftInputMode": "stateVisible|adjustResize",
      },
      "intent-filter": [
        {
          action: [{ $: { "android:name": "android.intent.action.VIEW" } }],
          category: [
            { $: { "android:name": "android.intent.category.DEFAULT" } },
            { $: { "android:name": "android.intent.category.BROWSABLE" } },
          ],
          data: [{ $: { "android:scheme": SCHEME } }],
        },
      ],
    });
    return cfg;
  });

  return config;
};
