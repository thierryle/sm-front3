import {Routes} from '@angular/router';
import {TeacherDanceClasses} from "@/pages/teacher/teacher-dance-classes/teacher-dance-classes";
import {danceClassesAsRoleResolver} from "@/pages/resolvers/dance-classes-as-role-resolver";
import {TeacherBookings} from "@/pages/teacher/teacher-bookings/teacher-bookings";
import {teacherBookingInfoResolver} from "@/pages/resolvers/teacher-booking-info-resolver";
import {Students} from "@/pages/teacher/students/students";
import {danceClassesAsTeacherResolver} from "@/pages/resolvers/dance-classes-as-teacher-resolver";
import {schoolsAsRoleResolver} from "@/pages/resolvers/schools-as-role-resolver";
import {PrivateSessions} from "@/pages/teacher/private-sessions/private-sessions";
import {privateSessionClassInstancesResolver} from "@/pages/resolvers/private-session-class-instances-resolver";
import {privateSessionsResolver} from "@/pages/resolvers/private-sessions-resolver";
import {privateSessionClassesResolver} from "@/pages/resolvers/private-session-classes-resolver";

export default [
    {
        path: 'dance-classes',
        component: TeacherDanceClasses,
        resolve: {
            objects: danceClassesAsRoleResolver,
            schools: schoolsAsRoleResolver
        },
        data: {role: 'TEACHER'}
    },
    {
        path: 'bookings',
        component: TeacherBookings,
        resolve: {
            teacherBookingInfo: teacherBookingInfoResolver
        }
    },
    {
        path: 'students',
        component: Students,
        resolve: {
            objects: danceClassesAsTeacherResolver,
            schools: schoolsAsRoleResolver
        },
        data: {role: 'TEACHER'}
    },
    {
        path: 'private-sessions',
        component: PrivateSessions,
        resolve: {
            privateSessions: privateSessionsResolver,
            privateSessionClasses: privateSessionClassesResolver,
            privateSessionClassInstances: privateSessionClassInstancesResolver,
            schools: schoolsAsRoleResolver
        },
        data: {role: 'TEACHER'}
    }
] as Routes;
