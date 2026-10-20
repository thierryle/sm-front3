import {DialogService} from "primeng/dynamicdialog";
import {Component, inject, input, linkedSignal, signal} from "@angular/core";
import {ConfirmationService, MessageService} from "primeng/api";
import {ActivatedRoute} from "@angular/router";
import {SchoolWithPricesDto} from "../../../../projects/sm-swagger-client/src";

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

    readonly schools = input.required<Array<SchoolWithPricesDto>>();
    selectedSchool = linkedSignal<SchoolWithPricesDto | undefined>(() => this.schools().length > 0 ? this.schools()[0] : undefined);
}
