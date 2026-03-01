import {Routes} from '@angular/router';
import {Events} from "@/pages/director/events/events";
import {eventsAsRoleResolver} from "@/pages/resolvers/events-as-role-resolver";
import {schoolsAsRoleResolver} from "@/pages/resolvers/schools-as-role-resolver";

export default [
    {
        path: 'events',
        component: Events,
        resolve: {
            events: eventsAsRoleResolver,
            schools: schoolsAsRoleResolver
        },
        data: {role: 'DIRECTOR'}
    }
] as Routes;
