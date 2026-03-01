import {Component, inject} from '@angular/core';
import {FileUpload} from "primeng/fileupload";
import {Button} from "primeng/button";
import {NgForOf, NgIf} from "@angular/common";
import {ImageCroppedEvent, ImageCropperComponent} from "ngx-image-cropper";
import {ImageControllerService, ImageDetailDto} from "sm-swagger-client";
import {DynamicDialogConfig, DynamicDialogRef} from "primeng/dynamicdialog";
import {Subject} from "rxjs";

@Component({
    selector: 'app-edit-avatar',
    imports: [
        FileUpload,
        Button,
        NgForOf,
        ImageCropperComponent
    ],
    templateUrl: './edit-avatar.html',
    standalone: true,
    styleUrl: './edit-avatar.scss'
})
export class EditAvatar {
    files: File[] = [];
    croppedImage: string | null = null;

    dialogConfig = inject(DynamicDialogConfig);
    dialogRef = inject(DynamicDialogRef);
    imageControllerService = inject(ImageControllerService);

    constructor() {
        // Le submit est envoyé depuis le footer
        const submit: Subject<boolean> = this.dialogConfig.data.submit;
        submit.subscribe(() => {
            this.dialogRef.close();
        })
    }

    // choose(event: any, callback: () => void) {
    //     callback();
    // }

    // onRemoveTemplatingFile(event: any, file: { size: any; }, removeFileCallback: (arg0: any, arg1: any) => void, index: any) {
    //     removeFileCallback(event, index);
    // }
    //
    // onClearTemplatingUpload(clear: () => void) {
    //     clear();
    // }

    onTemplatedUpload() {
        console.log('UPLOADED');
    }

    onSelectedFiles(event: any) {
        this.files = event.currentFiles;
    }

    /**
     * Clic sur le bouton d'envoi de l'image.
     * @param callback
     */
    uploadEvent(callback: () => void) {
        // callback();
        const image: ImageDetailDto = {
            contentType: this.croppedImage!.substring(this.croppedImage!.indexOf(':') + 1, this.croppedImage!.indexOf(';')),
            data: this.croppedImage!.split(',')[1],
            name: this.files[0].name
        };

        this.imageControllerService.setPersonAvatar1(this.dialogConfig.data?.personId, image).subscribe((thumbnail: ImageDetailDto) => {
            this.dialogRef.close(image.data);
        });
    }

    // formatSize(bytes: number) {
    //     const k = 1024;
    //     const dm = 3;
    //     const sizes = 'Ko';
    //     if (bytes === 0) {
    //         return `0 ${sizes[0]}`;
    //     }
    //
    //     const i = Math.floor(Math.log(bytes) / Math.log(k));
    //     const formattedSize = parseFloat((bytes / Math.pow(k, i)).toFixed(dm));
    //
    //     return `${formattedSize} ${sizes[i]}`;
    // }

    imageCropped(event: ImageCroppedEvent) {
        console.log('imageCropped', event);
        this.croppedImage = event.base64!;
    }

    imageLoaded() {
        // show cropper
    }

    cropperReady() {
        // cropper ready
    }

    loadImageFailed() {
        // show message
    }
}
