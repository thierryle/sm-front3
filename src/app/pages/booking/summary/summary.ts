import {Component, inject, OnInit} from '@angular/core';
import {ActivatedRoute, Router} from "@angular/router";
import {
    CartDto,
    DanceClassAndPriceDto,
    SchoolControllerService,
    SchoolWithPricesAndClosedDatesDto,
    SessionIdDto,
    StripeControllerService
} from "sm-swagger-client";
import {UserPrincipal} from "@/security/user-principal";
import {Card} from "primeng/card";
import {FormsModule, ReactiveFormsModule} from "@angular/forms";
import {Button} from "primeng/button";
import {DanceClass2Pipe} from "@/pipes/dance-class2-pipe";
import {STRUCTURE_PATH} from "@/services/referentiel-service";

@Component({
    selector: 'app-summary',
    imports: [
        Card,
        DanceClass2Pipe,
        FormsModule,
        ReactiveFormsModule,
        Button
    ],
    templateUrl: './summary.html',
    styleUrl: './summary.scss',
    standalone: true
})
export class Summary implements OnInit {
    private router = inject(Router);
    private route = inject(ActivatedRoute);
    private schoolControllerService = inject(SchoolControllerService);
    private stripeControllerService = inject(StripeControllerService);

    user: UserPrincipal | null = this.route.parent!.snapshot.data['user'];
    school: SchoolWithPricesAndClosedDatesDto = this.route.parent!.snapshot.data['school'];
    danceClasses: Array<number> = this.router.currentNavigation()?.extras?.state?.['danceClassesList'];

    danceClassesAndPrices?: Array<DanceClassAndPriceDto>;
    total?: number;
    administrationFee?: number;

    ngOnInit(): void {
        this.schoolControllerService.getPricesForStudent(this.user!.id!, this.school.id!, this.danceClasses).subscribe((result: Array<DanceClassAndPriceDto>) => {
            this.danceClassesAndPrices = result;
            this.total = result.map(danceClassAndPrice => danceClassAndPrice.price!.value!)
                .reduce((previous, current) => previous! + current, 0);

            // Frais d'inscription
            if (result.length > 0 && result[0].rank === 1 && this.school.administrationFee && this.school.administrationFee > 0) {
                this.administrationFee = this.school.administrationFee;
                this.total += this.school.administrationFee;
            }
        });
    }

    validate() {
        const cartDto: CartDto = {
            school: {
                id: this.school!.id,
                name: this.school!.name!
            },
            type: 'REGISTRATION',
            subscriptionType: 'ANNUAL',
            cartItems: this.danceClassesAndPrices!.map(danceClassAndPrice => ({
                objectId: danceClassAndPrice.danceClass!.id,
                quantity: 1
            })),
            successUrl: `/${STRUCTURE_PATH}/${this.school!.id}/result/{CART_ID}/{SESSION_ID}`,
            cancelUrl: `/${STRUCTURE_PATH}/${this.school!.id}`,
        };
        this.stripeControllerService.createSession(cartDto).subscribe((sessionIdDto: SessionIdDto) => {
            console.log('URL Stripe : ' + sessionIdDto.url);
            window.location.href = sessionIdDto.url!;
        });
    }
}
