import {Component, inject, input, OnInit} from '@angular/core';
import {SecurityService} from "@/security/security-service";
import {Router} from "@angular/router";
import {HomeDto} from "sm-swagger-client";

@Component({
    selector: 'app-landing',
    imports: [],
    templateUrl: './landing.html',
    styleUrl: './landing.scss'
})
export class Landing implements OnInit {
    private securityService = inject(SecurityService);
    private router = inject(Router);

    // Resolver
    home = input<HomeDto>();

    role: string | undefined = this.securityService.getStoredUser()?.getMainRole();

    ngOnInit(): void {
        if (this.role && this.role === 'STUDENT') {
            if (this.home()!.nbBookings! > 0) {
                // L'élève a des réservations : on montre les réservations
                this.router.navigate(['student/bookings']);
            } else if (this.home()!.nbSubscriptions! > 0) {
                // Pas de réservations mais des abonnements
                this.router.navigate(['student/subscriptions']);
            } else if (this.home()!.nbEvents! > 0) {
                // Il a des événements
                this.router.navigate(['student/events']);
            }
        }
    }
}
