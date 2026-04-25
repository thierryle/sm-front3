import {Routes} from '@angular/router';
import {StudentBookings} from "@/pages/student/student-bookings/student-bookings";
import {classInstancesResolver} from "@/pages/resolvers/class-instances-resolver";

export default [
    {
        path: 'bookings',
        component: StudentBookings,
        resolve: {
            classInstances: classInstancesResolver
            // schools: schoolsAsRoleResolver
        }
    }
] as Routes;
