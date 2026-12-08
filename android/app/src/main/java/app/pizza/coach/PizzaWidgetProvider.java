package app.pizza.coach;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;

public class PizzaWidgetProvider extends AppWidgetProvider {
    private static final String PREFS = "pizza_widget";
    private static final String K_TITLE = "title";
    private static final String K_SUB = "subtitle";

    public static void saveAndRefresh(Context ctx, String title, String subtitle) {
        if (ctx == null) return;
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        sp.edit()
                .putString(K_TITLE, title != null && !title.isEmpty() ? title : "Pronto per impastare")
                .putString(K_SUB, subtitle != null && !subtitle.isEmpty() ? subtitle : "Tocca per aprire calcolatore e timeline")
                .apply();
        refreshAll(ctx);
    }

    public static void refreshAll(Context ctx) {
        if (ctx == null) return;
        AppWidgetManager mgr = AppWidgetManager.getInstance(ctx);
        if (mgr == null) return;
        ComponentName cn = new ComponentName(ctx, PizzaWidgetProvider.class);
        int[] ids = mgr.getAppWidgetIds(cn);
        if (ids != null && ids.length > 0) {
            updateWidgets(ctx, mgr, ids);
        }
    }

    private static void updateWidgets(Context ctx, AppWidgetManager mgr, int[] ids) {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String title = sp.getString(K_TITLE, "Pronto per impastare");
        String sub = sp.getString(K_SUB, "Tocca per aprire calcolatore e timeline");
        PendingIntent pi = PendingIntent.getActivity(
                ctx, 9100,
                new Intent(ctx, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP),
                PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT
        );
        for (int id : ids) {
            RemoteViews rv = new RemoteViews(ctx.getPackageName(), R.layout.widget_pizza);
            rv.setTextViewText(R.id.widgetTitle, title);
            rv.setTextViewText(R.id.widgetSub, sub);
            rv.setOnClickPendingIntent(R.id.widgetRoot, pi);
            mgr.updateAppWidget(id, rv);
        }
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager appWidgetManager, int[] appWidgetIds) {
        updateWidgets(context, appWidgetManager, appWidgetIds);
    }
}
