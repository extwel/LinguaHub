package kz.kaznaru.capstone;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;

import kz.kaznaru.capstone.domain.CefrLevel;

// FEATURE: уровни CEFR A1–C1
class CefrLevelTest {

    @Test
    void containsLevelsFromA1ToC1InOrder() {

        assertEquals(
                List.of(CefrLevel.A1, CefrLevel.A2, CefrLevel.B1,
                        CefrLevel.B2, CefrLevel.C1),
                List.of(CefrLevel.values()));

        assertEquals("Beginner", CefrLevel.A1.getLevelName());
        assertEquals("Elementary", CefrLevel.A2.getLevelName());
        assertEquals("Intermediate", CefrLevel.B1.getLevelName());
        assertEquals("Upper-Intermediate", CefrLevel.B2.getLevelName());
        assertEquals("Advanced", CefrLevel.C1.getLevelName());
    }

    @Test
    void findsLevelByCodeOrNameIgnoringCaseAndSpaces() {

        assertEquals(Optional.of(CefrLevel.B2), CefrLevel.find("B2"));
        assertEquals(Optional.of(CefrLevel.B2), CefrLevel.find(" b2 "));
        assertEquals(Optional.of(CefrLevel.B2), CefrLevel.find("upper-intermediate"));
        assertEquals(Optional.of(CefrLevel.A2), CefrLevel.find("Elementary"));
    }

    @Test
    void returnsEmptyForUnknownLevel() {

        assertTrue(CefrLevel.find("C2").isEmpty());
        assertTrue(CefrLevel.find("Expert").isEmpty());
        assertTrue(CefrLevel.find("").isEmpty());
        assertTrue(CefrLevel.find(null).isEmpty());
    }

    @Test
    void matchesCourseLevelStoredAsCodeOrName() {

        assertTrue(CefrLevel.A1.matches("Beginner"));
        assertTrue(CefrLevel.A1.matches("a1"));
        assertFalse(CefrLevel.A1.matches("Elementary"));
        assertFalse(CefrLevel.A1.matches(null));
    }
}
