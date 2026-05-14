import {Routes} from '@angular/router';
import {TeacherDanceClasses} from "@/pages/teacher/teacher-dance-classes/teacher-dance-classes";
import {danceClassesAsRoleResolver} from "@/pages/resolvers/dance-classes-as-role-resolver";
import {TeacherBookings} from "@/pages/teacher/teacher-bookings/teacher-bookings";
import {teacherBookingInfoResolver} from "@/pages/resolvers/teacher-booking-info-resolver";

export default [
    {
        path: 'dance-classes',
        component: TeacherDanceClasses,
        resolve: {
            danceClasses: danceClassesAsRoleResolver
        },
        data: {role: 'TEACHER'}
    },
    {
        path: 'bookings',
        component: TeacherBookings,
        resolve: {
            teacherBookingInfo: teacherBookingInfoResolver
        }
    }
] as Routes;
