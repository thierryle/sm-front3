import {DialogService} from "primeng/dynamicdialog";
import {Component, inject, input, linkedSignal, signal} from "@angular/core";
import {ConfirmationService, MessageService} from "primeng/api";
import {ActivatedRoute} from "@angular/router";

@Component({
    standalone: true,
    template: ''
})
export abstract class BaseList2<T> {
    route = inject(ActivatedRoute);
    dialogService = inject(DialogService);
    messageService = inject(MessageService);
    confirmationService = inject(ConfirmationService);

    // Resolvers
    objectsInput = input.required<Array<T>>({alias: 'objects'});
    objects = linkedSignal(() => this.objectsInput());
    // objects = signal<Array<T>>(this.route.snapshot.data['objects']);
}
