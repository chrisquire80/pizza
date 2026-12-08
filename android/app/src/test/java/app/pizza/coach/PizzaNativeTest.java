package app.pizza.coach;

import org.junit.Test;
import static org.junit.Assert.*;

public class PizzaNativeTest {
    @Test
    public void exportNamesAllowsPngAndJson() {
        assertEquals("image/png", ExportNames.safeMime("image/png"));
        assertEquals("application/json", ExportNames.safeMime("application/json"));
        assertEquals("application/octet-stream", ExportNames.safeMime("text/html"));
        assertEquals("pizza-2026-12-07.png", ExportNames.safeName("pizza-2026-12-07.png"));
        assertEquals("pizza-export.png", ExportNames.safeName(".hidden"));
    }

    @Test
    public void watchOnlySilencesPhoneAndUsesWatchChannel() {
        assertEquals(TimerNotifier.CH_DONE_WATCH, TimerNotifier.doneChannel(true));
        assertEquals(TimerNotifier.CH_DONE, TimerNotifier.doneChannel(false));
        assertFalse(TimerNotifier.shouldPlayPhoneSound("tapping", true));
        assertTrue(TimerNotifier.shouldPlayPhoneSound("tapping", false));
        assertFalse(TimerNotifier.shouldPlayPhoneSound("off", false));
    }

    @Test
    public void telegramDirectValidatesAndExtractsChatId() {
        assertTrue(TelegramDirect.isValidToken("123456789:AAHdqTcvCH1vGWJxfSeofSAs0K5PALDsaw"));
        assertFalse(TelegramDirect.isValidToken("bad"));
        assertTrue(TelegramDirect.isValidChatId("987654321"));
        assertEquals("444555666", TelegramDirect.extractChatId("{\"ok\":true,\"result\":[{\"message\":{\"chat\":{\"id\":444555666}}}]}"));
    }

    @Test
    public void fridayReminderAlwaysTargetsFutureFriday() {
        java.util.Calendar tue = java.util.Calendar.getInstance();
        tue.set(2026, java.util.Calendar.DECEMBER, 8, 19, 0, 0); // Tuesday
        tue.set(java.util.Calendar.MILLISECOND, 0);
        long nextMs = FridayReminderScheduler.nextFridayMillis(tue.getTimeInMillis(), 18, 0);
        java.util.Calendar res = java.util.Calendar.getInstance();
        res.setTimeInMillis(nextMs);
        assertEquals(java.util.Calendar.FRIDAY, res.get(java.util.Calendar.DAY_OF_WEEK));
        assertEquals(18, res.get(java.util.Calendar.HOUR_OF_DAY));
        assertEquals(0, res.get(java.util.Calendar.MINUTE));
        assertTrue(nextMs > tue.getTimeInMillis());

        // Friday at 19:00 with target 18:00 must roll over to next week's Friday
        java.util.Calendar friLate = java.util.Calendar.getInstance();
        friLate.set(2026, java.util.Calendar.DECEMBER, 11, 19, 0, 0);
        friLate.set(java.util.Calendar.MILLISECOND, 0);
        long nextWeekMs = FridayReminderScheduler.nextFridayMillis(friLate.getTimeInMillis(), 18, 0);
        assertTrue(nextWeekMs - friLate.getTimeInMillis() > 6L * 86400000L);
    }
}
