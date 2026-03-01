import {Routes} from '@angular/router';
import {People} from "@/pages/admin/people/people";
import {peopleResolver} from "@/pages/resolvers/people-resolver";
import {schoolsResolver} from "@/pages/resolvers/schools-resolver";
import {Schools} from "@/pages/admin/schools/schools";

export default [
    {
        path: 'people',
        component: People,
        resolve: {
            people: peopleResolver,
            schools: schoolsResolver
        }
    },
    {
        path: 'schools',
        component: Schools,
        resolve: {
            schools: schoolsResolver
        }
    }
] as Routes;
