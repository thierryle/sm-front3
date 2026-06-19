import {Routes} from '@angular/router';
import {People} from "@/pages/admin/people/people";
import {peopleResolver} from "@/pages/resolvers/people-resolver";
import {schoolsResolver} from "@/pages/resolvers/schools-resolver";
import {Schools} from "@/pages/admin/schools/schools";
import {Bookings} from "@/pages/admin/bookings/bookings";
import {bookingsResolver} from "@/pages/resolvers/bookings-resolver";
import {Carts} from "@/pages/admin/carts/carts";
import {cartsResolver} from "@/pages/resolvers/carts-resolver";
import {cartYearsResolver} from "@/pages/resolvers/cart-years-resolver";

export default [
    {
        path: 'people',
        component: People,
        resolve: {
            objects: peopleResolver,
            schools: schoolsResolver
        }
    },
    {
        path: 'schools',
        component: Schools,
        resolve: {
            objects: schoolsResolver
        }
    },
    {
        path: 'bookings',
        component: Bookings,
        resolve: {
            bookings: bookingsResolver
        }
    },
    {
        path: 'carts',
        component: Carts,
        resolve: {
            carts: cartsResolver,
            cartYears: cartYearsResolver
        }
    }
] as Routes;
