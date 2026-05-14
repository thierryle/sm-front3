import {Routes} from '@angular/router';
import {StudentBookings} from "@/pages/student/student-bookings/student-bookings";
import {classInstancesResolver} from "@/pages/resolvers/class-instances-resolver";
import {StudentSubscriptions} from "@/pages/student/student-subscriptions/student-subscriptions";
import {subscriptionsOfUserResolver} from "@/pages/resolvers/subscriptions-of-user-resolver";
import {registrationsOnlyOfUserResolver} from "@/pages/resolvers/registrations-only-of-user-resolver";
import {schoolsWithRegistrationsOnlyResolver} from "@/pages/resolvers/schools-with-registrations-only-resolver";

export default [
    {
        path: 'bookings',
        component: StudentBookings,
        resolve: {
            classInstances: classInstancesResolver
            // schools: schoolsAsRoleResolver
        }
    },
    {
        path: 'subscriptions',
        component: StudentSubscriptions,
        resolve: {
            subscriptions: subscriptionsOfUserResolver,
            registrationsOnly: registrationsOnlyOfUserResolver,
            schoolsWithRegistrationsOnly: schoolsWithRegistrationsOnlyResolver
        }
    }
] as Routes;
