import {Routes} from '@angular/router';
import {Events} from "@/pages/director/events/events";
import {eventsAsRoleResolver} from "@/pages/resolvers/events-as-role-resolver";
import {schoolsAsRoleResolver} from "@/pages/resolvers/schools-as-role-resolver";
import {DanceClasses} from "@/pages/director/dance-classes/dance-classes";
import {danceClassesAsRoleResolver} from "@/pages/resolvers/dance-classes-as-role-resolver";
import {DirectorSchools} from "@/pages/director/director-schools/director-schools";
import {Members} from "@/pages/director/members/members";
import {peopleAsRoleResolver} from "@/pages/resolvers/people-as-role-resolver";

export default [
    {
        path: 'schools',
        component: DirectorSchools,
        resolve: {
            schools: schoolsAsRoleResolver
        },
        data: {role: 'DIRECTOR'}
    },
    {
        path: 'members',
        component: Members,
        resolve: {
            members: peopleAsRoleResolver,
            schools: schoolsAsRoleResolver
        },
        data: {role: 'DIRECTOR'}
    },
    {
        path: 'events',
        component: Events,
        resolve: {
            events: eventsAsRoleResolver,
            schools: schoolsAsRoleResolver
        },
        data: {role: 'DIRECTOR'}
    },
    {

        path: 'dance-classes',
        component: DanceClasses,
        resolve: {
            danceClasses: danceClassesAsRoleResolver,
            schools: schoolsAsRoleResolver
        },
        data: {role: 'DIRECTOR'}
    }
] as Routes;
