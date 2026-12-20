import {Component, effect, inject, input, linkedSignal, signal} from '@angular/core';
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {ConfirmationService, MessageService} from "primeng/api";
import {Button} from "primeng/button";
import {TableModule} from "primeng/table";
import {Toolbar} from "primeng/toolbar";
import {Select} from "primeng/select";
import {FormsModule} from "@angular/forms";
import {Toast} from "primeng/toast";
import {ConfirmDialog} from "primeng/confirmdialog";
import {ActivatedRoute} from "@angular/router";
import {SchoolWithPricesDto, SubscriptionControllerService, SubscriptionDto} from "sm-swagger-client";
import {Subject} from "rxjs";
import {SIZE_MD} from "@/services/referentiel-service";
import {Footer} from "@/pages/common/footer/footer";
import {EditSubscription} from "@/pages/common/subscription/edit-subscription/edit-subscription";
import {DatePipe} from "@angular/common";
import {SubscriptionTypePipe} from "@/pipes/subscription-type-pipe";
import {PersonPipe} from "@/pipes/person-pipe";

@Component({
    selector: 'app-director-subscriptions',
    imports: [
        Button,
        TableModule,
        Toolbar,
        Select,
        FormsModule,
        Toast,
        ConfirmDialog,
        DatePipe,
        SubscriptionTypePipe,
        PersonPipe
    ],
    providers: [DialogService, MessageService, ConfirmationService],
    templateUrl: './director-subscriptions.html',
    styleUrl: './director-subscriptions.scss',
    standalone: true
})
export class DirectorSubscriptions {
    private subscriptionControllerService = inject(SubscriptionControllerService);
    private route = inject(ActivatedRoute);
    private dialogService = inject(DialogService);
    private messageService = inject(MessageService);
    private confirmationService = inject(ConfirmationService);

    // Resolvers
    schools = input.required<Array<SchoolWithPricesDto>>();
    selectedSchool = linkedSignal<SchoolWithPricesDto | undefined>(() => this.schools().length > 0 ? this.schools()[0] : undefined);

    subscriptions?: Array<SubscriptionDto>;

    constructor() {
        effect(() => {
            if (this.selectedSchool()) {
                this.refresh(this.selectedSchool()!);
            }
        });
    }

    onCreate() {
        const dialogRef: DynamicDialogRef | null = this.dialogService.open(EditSubscription, {
            header: 'Nouvel abonnement',
            data: {
                object: signal<SubscriptionDto | undefined>(undefined),
                school: this.selectedSchool,
                submit: new Subject<boolean>(),
                valid: signal<boolean>(false)
            },
            focusOnShow: false,
            width: SIZE_MD,
            templates: {
                footer: Footer
            }
        });

        dialogRef?.onClose.subscribe((updated: boolean) => {
            if (updated) {
                this.refresh(this.selectedSchool()!);
            }
        });
    }

    onEdit(subscription: SubscriptionDto) {
        const dialogRef: DynamicDialogRef | null = this.dialogService.open(EditSubscription, {
            header: 'Modification',
            data: {
                object: signal<SubscriptionDto | undefined>(subscription),
                school: this.selectedSchool,
                submit: new Subject<boolean>(),
                valid: signal<boolean>(false)
            },
            focusOnShow: false,
            width: SIZE_MD,
            templates: {
                footer: Footer
            }
        });

        dialogRef?.onClose.subscribe((updated: boolean) => {
            if (updated) {
                this.messageService.add({severity: 'success', summary: 'Mise à jour', detail: 'La mise à jour a été effectuée avec succès'});
                this.refresh(this.selectedSchool()!);
            }
        });
    }

    onDelete(subscription: SubscriptionDto) {
        this.confirmationService.confirm({
            message: `Etes-vous sûr de vouloir supprimer l'abonnement' de ${subscription.person!.firstName} ${subscription.person!.lastName} ?`,
            header: 'Suppression',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.subscriptionControllerService.deleteSubscriptionById(subscription.id!).subscribe(() => {
                    this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'La suppression a été effectuée avec succès'});
                    this.refresh(this.selectedSchool()!);
                });
            }
        });
    }

    private refresh(school: SchoolWithPricesDto) {
        this.subscriptionControllerService.findSubscriptionsBySchoolId(school.id!).subscribe((result: Array<SubscriptionDto>) => {
            this.subscriptions = result;
        });
    }
}
