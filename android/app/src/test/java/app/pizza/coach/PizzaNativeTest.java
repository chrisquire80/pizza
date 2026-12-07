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
        assertEquals("444555666", TelegramDirect.extractChatId("{\\"ok\\":true,\\"result\\":[{\\"message\\":{\\"chat\\":{\\"id\\":444555666}}}]}"));
    }
}
