
package kz.kaznaru.capstone;

import kz.kaznaru.capstone.domain.CourseRepository;
import kz.kaznaru.capstone.infra.InMemoryCourseRepository;

class CourseRepositoryTest
        extends CourseRepositoryContractTest {

    @Override
    protected CourseRepository createRepository() {

        return new InMemoryCourseRepository();
    }
}
