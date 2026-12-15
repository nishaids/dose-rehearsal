package org.techphantoms.dose

import java.time.ZonedDateTime
import org.json.JSONObject
import org.junit.Assert.*
import org.junit.Test

class ClockTest {
    private val hour = 60 * 60_000L
    private val now = 1_800_000_000_000L

    @Test
    fun smallDriftIsAccepted() {
        val seen = Schedule.Seen(now - hour, 1_000)
        val v = Schedule.clock(now, 1_000 + hour, seen)
        assertEquals(Schedule.Verdict.OK, v)
        assertTrue(Schedule.reliable(v))
        assertNull(Schedule.hold(v))
    }

    @Test
    fun backwardsClockSuspendsScheduling() {
        val v = Schedule.clock(now - hour, 6_000, Schedule.Seen(now, 5_000))
        assertEquals(Schedule.Verdict.ROLLBACK, v)
        assertFalse(Schedule.reliable(v))
        assertNotNull(Schedule.hold(v))
    }

    @Test
    fun forwardJumpSuspendsScheduling() {
        val v = Schedule.clock(now + 6 * hour, 6_000, Schedule.Seen(now, 5_000))
        assertEquals(Schedule.Verdict.JUMPED, v)
        assertFalse(Schedule.reliable(v))
        assertNotNull(Schedule.hold(v))
    }

    @Test
    fun restartKeepsSchedulingWhenTheDateIsSane() {
        val v = Schedule.clock(now + hour, 10, Schedule.Seen(now, 9_000))
        assertEquals(Schedule.Verdict.RESTART, v)
        assertTrue(Schedule.reliable(v))
        assertNull(Schedule.hold(v))
    }

    @Test
    fun restartWithAnEarlierDateIsStillSuspended() {
        val v = Schedule.clock(now - 2 * hour, 10, Schedule.Seen(now, 9_000))
        assertEquals(Schedule.Verdict.ROLLBACK, v)
        assertFalse(Schedule.reliable(v))
    }

    @Test
    fun restartAfterAForwardJumpStaysSuspended() {
        val v = Schedule.clock(now + 3 * 24 * hour, 10, Schedule.Seen(now, 9_000))
        assertEquals(Schedule.Verdict.JUMPED, v)
        assertFalse(Schedule.reliable(v))
    }

    @Test
    fun aHeldClockStaysSuspendedUntilStaffConfirm() {
        assertFalse(Schedule.reliable(Schedule.Verdict.HELD))
        assertNotNull(Schedule.hold(Schedule.Verdict.HELD))
    }

    @Test
    fun firstSightingOnlySetsTheBaseline() {
        val v = Schedule.clock(now, 1, null)
        assertEquals(Schedule.Verdict.FIRST, v)
        assertTrue(Schedule.reliable(v))
    }

    @Test
    fun onlyStaffResetCanResumeAfterCorrection() {
        val seen = Schedule.Seen(now, 5_000)
        assertEquals(Schedule.Verdict.JUMPED, Schedule.clock(now + 6 * hour, 6_000, seen))
        assertEquals(Schedule.Verdict.HELD, Schedule.clock(now + 7_000, 12_000, seen, true))
        assertEquals(Schedule.Verdict.HELD, Schedule.clock(now + 7_000, 10, seen, true))
        assertEquals(Schedule.Verdict.HELD, Schedule.clock(now + hour, hour + 5_000, seen, true))
        assertEquals(Schedule.Verdict.HELD, Schedule.clock(now, 10, null, true))
        assertEquals(Schedule.Verdict.OK, Schedule.clock(now + 7_000, 12_000, seen))
    }

    @Test
    fun unverifiedClockBlocksScheduling() {
        val p =
            JSONObject()
                .put("caseId", "synthetic")
                .put("revision", 1)
                .put("status", "active")
                .put("clock", "09:00")
        val at = ZonedDateTime.of(2026, 12, 13, 17, 0, 0, 0, Schedule.zone)
        assertNull(Schedule.next(p, at, true, true, true, false))
        assertNotNull(Schedule.next(p, at, true, true, true, true))
        val due = at.toInstant().toEpochMilli() - 60_000
        assertFalse(Schedule.accepts(p, at, "synthetic", 1, due, due, true, false))
        assertTrue(Schedule.accepts(p, at, "synthetic", 1, due, due, true, true))
    }

    @Test
    fun unreadableDateSuspendsScheduling() {
        val p =
            JSONObject()
                .put("caseId", "synthetic")
                .put("revision", 1)
                .put("status", "active")
                .put("clock", "09:00")
                .put("start", "14 December")
        val at = ZonedDateTime.of(2026, 12, 13, 17, 0, 0, 0, Schedule.zone)
        assertNull(Schedule.next(p, at, true, true, true, true))
        val due = at.toInstant().toEpochMilli()
        assertFalse(Schedule.accepts(p, at, "synthetic", 1, due, due, true))
        p.put("start", "2026-12-14")
        assertNotNull(Schedule.next(p, at, true, true, true, true))
        p.put("start", JSONObject.NULL).put("end", "tomorrow")
        assertNull(Schedule.next(p, at, true, true, true, true))
    }
}
