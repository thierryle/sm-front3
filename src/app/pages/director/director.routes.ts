import {Routes} from '@angular/router';
import {Events} from "@/pages/director/events/events";
import {eventsAsRoleResolver} from "@/pages/resolvers/events-as-role-resolver";
import {schoolsAsRoleResolver} from "@/pages/resolvers/schools-as-role-resolver";
import {DanceClasses} from "@/pages/director/dance-classes/dance-classes";
import {danceClassesAsRoleResolver} from "@/pages/resolvers/dance-classes-as-role-resolver";
import {DirectorSchools} from "@/pages/director/director-schools/director-schools";
import {Members} from "@/pages/director/members/members";
import {peopleAsRoleResolver} from "@/pages/resolvers/people-as-role-resolver";
import {Rooms} from "@/pages/director/rooms/rooms";
import {roomsAsRoleResolver} from "@/pages/resolvers/rooms-as-role-resolver";
import {DirectorSubscriptions} from "@/pages/director/director-subscriptions/director-subscriptions";
import {Contacts} from "@/pages/director/contacts/contacts";
import {contactsAsRoleResolver} from "@/pages/resolvers/contacts-as-role-resolver";
import {cartsAsRoleResolver} from "@/pages/resolvers/carts-as-role-resolver";
import {DirectorCarts} from "@/pages/director/director-carts/director-carts";
import {
    schoolsWithRegistrationsOnlyOrCardResolver
} from "@/pages/resolvers/schools-with-registrations-only-or-card-resolver";
import {Expirations} from "@/pages/director/expirations/expirations";
import {schoolsInPerimeterResolver} from "@/pages/resolvers/schools-in-perimeter-resolver";

export default [
    {
        path: 'schools',
        component: DirectorSchools,
        resolve: {
            objects: schoolsAsRoleResolver
        },
        data: {role: 'DIRECTOR'}
    },
    {
        path: 'members',
        component: Members,
        resolve: {
            objects: peopleAsRoleResolver,
            schools: schoolsInPerimeterResolver
        },
        data: {role: 'DIRECTOR'}
    },
    {
        path: 'contacts',
        component: Contacts,
        resolve: {
            objects: contactsAsRoleResolver,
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
            objects: danceClassesAsRoleResolver,
            schools: schoolsAsRoleResolver
        },
        data: {role: 'DIRECTOR'}
    },
    {
        path: 'rooms',
        component: Rooms,
        resolve: {
            objects: roomsAsRoleResolver,
            schools: schoolsAsRoleResolver
        },
        data: {role: 'DIRECTOR'}
    },
    {
        path: 'subscriptions',
        component: DirectorSubscriptions,
        resolve: {
            schools: schoolsAsRoleResolver
        },
        data: {role: 'DIRECTOR'}
    },
    {
        path: 'carts',
        component: DirectorCarts,
        resolve: {
            objects: cartsAsRoleResolver
        },
        data: {role: 'DIRECTOR'}
    },
    {
        path: 'expirations',
        component: Expirations,
        resolve: {
            schools: schoolsWithRegistrationsOnlyOrCardResolver
        }
    }
] as Routes;
