import {Component, computed, inject, WritableSignal} from '@angular/core';
import {DynamicDialogConfig} from "primeng/dynamicdialog";
import {EventWithTeachersDto, SchoolWithPricesAndClosedDatesDto} from "sm-swagger-client";
import {EditTab} from "@/services/referentiel-service";
import {Avatar} from "primeng/avatar";
import {Button} from "primeng/button";
import {Toolbar} from "primeng/toolbar";

@Component({
    selector: 'app-header-event',
    imports: [
        Avatar,
        Button,
        Toolbar
    ],
    templateUrl: './header-event.html',
    standalone: true,
    styleUrl: './header-event.scss'
})
export class HeaderEvent {
    dialogConfig = inject(DynamicDialogConfig);

    editTab: typeof EditTab = EditTab;

    tab: WritableSignal<EditTab> = this.dialogConfig.data.tab;
    event: WritableSignal<EventWithTeachersDto | undefined> = this.dialogConfig.data.object;
    imageData = computed(() => this.event()?.thumbnail ? 'data:image/png;base64,' + this.event()!.thumbnail!.data : undefined);
    initial = computed(() => this.event()?.name?.at(0) || '');
    name = computed(() => this.event()?.name || '');

    onTabSelect(tab: EditTab) {
        this.tab.set(tab);
    }
}
