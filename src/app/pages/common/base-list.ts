import {DialogService} from "primeng/dynamicdialog";
import {Component, inject} from "@angular/core";
import {ConfirmationService, MessageService} from "primeng/api";
import {ActivatedRoute} from "@angular/router";

@Component({
    standalone: true,
    template: ''
})
export abstract class BaseList<T> {
    route = inject(ActivatedRoute);
    dialogService = inject(DialogService);
    messageService = inject(MessageService);
    confirmationService = inject(ConfirmationService);

    // Resolvers
    objects: Array<T> = this.route.snapshot.data['objects'];
}
