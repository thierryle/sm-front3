import {Routes} from '@angular/router';
import {Booking} from "@/pages/booking/booking";
import {Planning} from "@/pages/booking/planning/planning";
import {schoolResolver} from "@/pages/resolvers/school-resolver";
import {futureEventOfSchoolsResolver} from "@/pages/resolvers/future-event-of-schools-resolver";
import {Result} from "@/pages/booking/result/result";
import {cartResolver} from "@/pages/resolvers/cart-resolver";
import {danceClassesOfSchoolResolver} from "@/pages/resolvers/dance-classes-of-school-resolver";
import {Connexion} from "@/pages/booking/connexion/connexion";
import {RegisterWithFee} from "@/pages/booking/register-with-fee/register-with-fee";
import {userResolver} from "@/pages/resolvers/user-resolver";
import {nbDaysLeftResolver} from "@/pages/resolvers/nb-days-left-resolver";
import {Subscription} from "@/pages/booking/subscription/subscription";
import {Summary} from "@/pages/booking/summary/summary";
import {Empty} from "@/pages/empty/empty";
import {schoolRedirectGuard} from "@/pages/booking/school-redirect-guard";
import {childrenResolver} from "@/pages/resolvers/children-resolver";
import {privateSessionsOfSchoolResolver} from "@/pages/resolvers/private-sessions-of-school-resolver";

export default [
    {
        path: ':schoolCode',
        component: Empty,
        canActivate: [schoolRedirectGuard],
        data: {targetPath: null},
    },
    {
        path: ':schoolCode/registration',
        component: Empty,
        canActivate: [schoolRedirectGuard],
        data: {targetPath: 'register-with-fee'},
    },
    {
        path: 'id/:schoolId',
        component: Booking,
        resolve: {
            school: schoolResolver,
            user: userResolver
        },
        runGuardsAndResolvers: 'always',
        children: [
            {
                path: '',
                component: Planning,
                resolve: {
                    danceClasses: danceClassesOfSchoolResolver,
                    events: futureEventOfSchoolsResolver,
                    nbDaysLeft: nbDaysLeftResolver,
                    privateSessions: privateSessionsOfSchoolResolver
                }
            },
            {
                path: 'connexion',
                component: Connexion
            },
            {
                path: 'subscription',
                component: Subscription
            },
            {
                path: 'register-with-fee',
                component: RegisterWithFee
            },
            {
                path: 'summary',
                component: Summary,
                resolve: {
                    children: childrenResolver
                }
            },
            {
                path: 'result/:cartId/:sessionId',
                component: Result,
                resolve: {
                    cart: cartResolver
                }
            },
            {
                path: 'result',
                component: Result
                // resolve: {
                //     bookingInfo: bookingInfoResolver
                // }
            }
        ]
    }
] as Routes;
