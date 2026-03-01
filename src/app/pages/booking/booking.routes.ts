import {Routes} from '@angular/router';
import {Booking} from "@/pages/booking/booking";
import {Planning} from "@/pages/booking/planning/planning";
import {schoolResolver} from "@/pages/resolvers/school-resolver";
import {futureEventOfSchoolsResolver} from "@/pages/resolvers/future-event-of-schools-resolver";
import {Result} from "@/pages/booking/result/result";
import {cartResolver} from "@/pages/resolvers/cart-resolver";

export default [
    {
        path: ':schoolId',
        component: Booking,
        resolve: {
            school: schoolResolver
        },
        children: [
            {
                path: 'planning',
                component: Planning,
                resolve: {
                    // danceClasses: DanceClassesOfSchoolResolver,
                    events: futureEventOfSchoolsResolver,
                    // nbDaysLeft: NbDaysLeftResolver,
                    // privateSessions: PrivateSessionsOfSchoolResolver
                }
            }, {
                path: 'result/:cartId/:sessionId',
                component: Result,
                resolve: {
                    cart: cartResolver
                }
            }, {
                path: 'result',
                component: Result
            }
        ]
    }
] as Routes;
