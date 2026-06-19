import {Component, inject, signal} from '@angular/core';
import {RoomControllerService, RoomDto, SchoolWithPricesDto} from "sm-swagger-client";
import {DialogService, DynamicDialogRef} from "primeng/dynamicdialog";
import {ConfirmationService, MessageService} from "primeng/api";
import {Button} from "primeng/button";
import {ConfirmDialog} from "primeng/confirmdialog";
import {TableModule} from "primeng/table";
import {Toast} from "primeng/toast";
import {Toolbar} from "primeng/toolbar";
import {Subject} from "rxjs";
import {SIZE_MD} from "@/services/referentiel-service";
import {Footer} from "@/pages/common/footer/footer";
import {EditRoom} from "@/pages/common/room/edit-room/edit-room";
import {BaseList} from "@/pages/common/base-list";

@Component({
    selector: 'app-rooms',
    imports: [
        Button,
        Toolbar,
        TableModule,
        ConfirmDialog,
        Toast
    ],
    providers: [DialogService, MessageService, ConfirmationService],
    templateUrl: './rooms.html',
    styleUrl: './rooms.scss',
    standalone: true
})
export class Rooms extends BaseList<RoomDto> {
    roomControllerService = inject(RoomControllerService);

    // Resolvers
    schools: Array<SchoolWithPricesDto> = this.route.snapshot.data['schools'];

    onCreate() {
        const dialogRef: DynamicDialogRef | null = this.dialogService.open(EditRoom, {
            header: 'Nouvelle salle',
            data: {
                object: signal<RoomDto | undefined>(undefined),
                schools: this.schools,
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
                this.messageService.add({severity: 'success', summary: 'Ajout', detail: 'L\'ajout a été effectué avec succès'});
                this.refresh();
            }
        });
    }

    onEditRoom(room: RoomDto) {
        const dialogRef: DynamicDialogRef | null = this.dialogService.open(EditRoom, {
            header: 'Modification',
            data: {
                object: signal<RoomDto | undefined>(room),
                schools: this.schools,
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
                this.refresh();
            }
        });
    }

    onDeleteRoom(room: RoomDto) {
        this.confirmationService.confirm({
            message: `Etes-vous sûr de vouloir supprimer la salle ${room.name} ?`,
            header: 'Suppression',
            icon: 'pi pi-exclamation-triangle',
            accept: () => {
                this.roomControllerService.deleteRoomById(room.id!).subscribe(() => {
                    this.messageService.add({severity: 'success', summary: 'Suppression', detail: 'La suppression a été effectuée avec succès'});
                    this.refresh();
                });
            }
        });
    }

    private refresh() {
        this.roomControllerService.findRoomsAsRole('DIRECTOR').subscribe(updated => {
            this.objects = updated;
        });
    }
}
