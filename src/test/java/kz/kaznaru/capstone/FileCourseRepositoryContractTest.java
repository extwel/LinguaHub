package kz.kaznaru.capstone;

import java.nio.file.Path;

import org.junit.jupiter.api.io.TempDir;

import kz.kaznaru.capstone.domain.CourseRepository;
import kz.kaznaru.capstone.infra.FileCourseRepository;

// M4-02: файловое хранилище проходит тот же контракт, что и in-memory.
class FileCourseRepositoryContractTest
        extends CourseRepositoryContractTest {

    @TempDir
    Path tempDir;

    @Override
    protected CourseRepository createRepository() {

        return new FileCourseRepository(tempDir.resolve("courses.csv"));
    }
}
