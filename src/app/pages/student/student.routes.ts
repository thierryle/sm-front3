import {Routes} from '@angular/router';
import {StudentBookings} from "@/pages/student/student-bookings/student-bookings";
import {classInstancesResolver} from "@/pages/resolvers/class-instances-resolver";
import {StudentSubscriptions} from "@/pages/student/student-subscriptions/student-subscriptions";
import {subscriptionsOfUserResolver} from "@/pages/resolvers/subscriptions-of-user-resolver";
import {registrationsOnlyOfUserResolver} from "@/pages/resolvers/registrations-only-of-user-resolver";
import {schoolsWithRegistrationsOnlyResolver} from "@/pages/resolvers/schools-with-registrations-only-resolver";
import {StudentEvents} from "@/pages/student/student-events/student-events";
import {bookableSchoolsResolver} from "@/pages/resolvers/bookable-schools-resolver";
import {futureEventsResolver} from "@/pages/resolvers/future-events-resolver";
import {StudentDanceClasses} from "@/pages/student/student-dance-classes/student-dance-classes";
import {danceClassesByFamilyResolver} from "@/pages/resolvers/dance-classes-by-family-resolver";
import {bookableSchoolsWithAnnualResolver} from "@/pages/resolvers/bookable-schools-with-annual-resolver";
import {schoolsWithCardsResolver} from "@/pages/resolvers/schools-with-cards-resolver";

export default [
    {
        path: 'bookings',
        component: StudentBookings,
        resolve: {
            objects: classInstancesResolver,
            schools: schoolsWithCardsResolver
        }
    },
    {
        path: 'subscriptions',
        component: StudentSubscriptions,
        resolve: {
            subscriptions: subscriptionsOfUserResolver,
            registrationsOnly: registrationsOnlyOfUserResolver,
            schoolsWithRegistrationsOnly: schoolsWithRegistrationsOnlyResolver,
            schoolsWithCards: schoolsWithCardsResolver
        }
    },
    {
        path: 'events',
        component: StudentEvents,
        resolve: {
            objects: futureEventsResolver,
            schools: bookableSchoolsResolver
        }
    },
    {
        path: 'dance-classes',
        component: StudentDanceClasses,
        resolve: {
            peopleAndDanceClasses: danceClassesByFamilyResolver,
            schools: bookableSchoolsWithAnnualResolver
        }
    }
] as Routes;
