import {Component, computed, inject, input, OnInit, signal} from '@angular/core';
import {
    CartDto,
    DanceClassWithTeachersDto,
    SchoolWithPricesAndClosedDatesDto,
    SessionIdDto,
    StripeControllerService
} from "sm-swagger-client";
import {SIZE_MD, STRUCTURE_PATH} from "@/services/referentiel-service";
import {TableModule} from "primeng/table";
import {DanceClassItem} from "@/pages/common/dance-class/dance-class-item/dance-class-item";
import {Button} from "primeng/button";
import {Router} from "@angular/router";
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {Subject} from "rxjs";
import {Footer} from "@/pages/common/footer/footer";
import {DatesSelect} from "@/pages/common/dates-select/dates-select";
import {UserPrincipal} from "@/security/user-principal";
import {BookAction} from "@/pages/common/book-action";
import {BreakpointObserver, Breakpoints} from "@angular/cdk/layout";
import {DanceClassSelect} from "@/pages/common/dance-class/dance-class-select/dance-class-select";
import {DanceClassService} from "@/services/dance-class.service";

@Component({
    selector: 'app-dance-class-planning',
    imports: [
        TableModule,
        DanceClassItem,
        Button
    ],
    providers: [DialogService],
    templateUrl: './dance-class-planning.html',
    standalone: true,
    styleUrl: './dance-class-planning.scss'
})
export class DanceClassPlanning implements OnInit {
    private router = inject(Router);
    private dialogService = inject(DialogService);
    private breakpointObserver = inject(BreakpointObserver);
    private stripeControllerService = inject(StripeControllerService)
    private danceClassService = inject(DanceClassService);

    user = input<UserPrincipal | null>(null);
    danceClasses = input.required<Array<DanceClassWithTeachersDto>>();
    school = input.required<SchoolWithPricesAndClosedDatesDto>();

    rooms = computed(() => this.danceClassService.extractRooms(this.danceClasses()));
    danceClassesByDay = computed(() => this.danceClassService.extractDanceClassesByRoom(this.danceClasses(), this.rooms()));
    isOff = computed(() => this.school().bookingEndDate && new Date(this.school().bookingEndDate!) < (new Date()));
    isMobile: boolean = false;

    ngOnInit(): void {
        this.breakpointObserver
            .observe([Breakpoints.Handset])
            .subscribe(result => {
                this.isMobile = result.matches;
            });
    }

    book(danceClass: DanceClassWithTeachersDto) {
        const dialogRef: DynamicDialogRef | null = this.dialogService.open(DatesSelect, {
            header: `Réservation du cours de ${danceClass.name}`,
            data: {
                danceClass: signal<DanceClassWithTeachersDto>(danceClass),
                submit: new Subject<boolean>(),
                valid: signal<boolean>(false),
                user: signal<UserPrincipal | null>(this.user())
            },
            focusOnShow: false,
            width: SIZE_MD,
            // height: '90%',
            templates: {
                footer: Footer
            }
        });

        dialogRef?.onClose.subscribe((bookAction: BookAction) => {
            if (bookAction) {
                if (bookAction.bookResult) {
                    // La réservation a été faite
                    this.router.navigate([STRUCTURE_PATH, this.school().id, 'result'], {state: {bookResult: bookAction.bookResult}});
                } else if (bookAction.bookList) {
                    if (this.user()) {
                        // L'utilisateur est connecté mais n'a pas assez de crédit
                        this.router.navigate([STRUCTURE_PATH, this.school().id, 'subscription'], {state: {bookList: bookAction.bookList}});
                    } else {
                        // Utilisateur non-connecté
                        this.router.navigate([STRUCTURE_PATH, this.school().id, 'connexion'], {state: {bookList: bookAction.bookList}});
                    }
                }
            }
        });
    }

    onReplay() {
        const dialogRef: DynamicDialogRef | null = this.dialogService.open(DanceClassSelect, {
            header: `Sélection du cours`,
            data: {
                danceClasses: signal<Array<DanceClassWithTeachersDto>>(this.danceClasses()),
                submit: new Subject<boolean>(),
                valid: signal<boolean>(false)
            },
            focusOnShow: false,
            width: SIZE_MD,
            templates: {
                footer: Footer
            }
        });

        dialogRef?.onClose.subscribe((danceClass?: DanceClassWithTeachersDto) => {
            if (danceClass) {
                this.prepareReplayPayment(danceClass);
            }
        });
    }

    private prepareReplayPayment(danceClass: DanceClassWithTeachersDto) {
        const cartDto: CartDto = {
            school: {
                id: this.school()!.id,
                name: this.school!.name!
            },
            type: 'SIMPLE_REPLAY',
            subscriptionType: 'REPLAY',
            cartItems: [{
                objectId: danceClass.id,
                name: 'Replay de ' + danceClass.name + (danceClass.level ? ' ' + danceClass.level : ''),
                quantity: 1
            }],
            successUrl: `/${STRUCTURE_PATH}/${this.school()!.id}/result/{CART_ID}/{SESSION_ID}`,
            cancelUrl: `/${STRUCTURE_PATH}/${this.school()!.id}`
        };

        this.stripeControllerService.createSession(cartDto).subscribe((sessionIdDto: SessionIdDto) => {
            console.log('URL Stripe : ' + sessionIdDto.url);
            window.location.href = sessionIdDto.url!;
        });
    }
}
