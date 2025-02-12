import { Component, inject, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { SpinnerServicesService } from '../../services/spinner-services.service';
import { ToastServiceService } from '../../services/toast-service.service';
import { CommonModule } from '@angular/common';


interface pluginDetails {
  id: number;
  userId: number;
  websiteUrl: string;
  createdOn: string;
  endDate: string;
}
interface Pagination {
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  pageNumbers?: number[];
}

@Component({
  selector: 'app-plugin-details',
  imports: [CommonModule],
  templateUrl: './plugin-details.component.html',
  styleUrl: './plugin-details.component.scss'
})
export class PluginDetailsComponent implements OnInit {

    private authServices = inject(AuthService);
    private toastService = inject(ToastServiceService);
  
  pluginDetails: pluginDetails[] = [];

  pagination: Pagination = {
    pageNumber: 1,
    pageSize: 10,
    totalCount: 0,
    totalPages: 0,
  };


  ngOnInit(): void {
    this.getpluginDetails();
  }

  getpluginDetails(pageNumber: number = 1, pageSize: number = 10) {

    this.authServices.getAdminPluginDetails(pageNumber, pageSize).subscribe({
      next: (response) => {        
        if (response?.success && Array.isArray(response.data.items)) {
          
          this.pluginDetails = response.data.items.map((plugin: any) => ({
            id: plugin.id,
            userId: plugin.userId,
            websiteUrl: plugin.websiteUrl,
            createdOn: new Date(plugin.createdOn),
            endDate: new Date(plugin.endDate),
          }));

          this.pagination.pageNumber = response.data.pageNumber;
          this.pagination.pageSize = response.data.pageSize;
          this.pagination.totalCount = response.data.totalCount;
          this.pagination.totalPages = Math.ceil(response.data.totalCount / response.data.pageSize);

          // Generate an array of page numbers
          this.pagination.pageNumbers = Array.from(
            { length: this.pagination.totalPages },
            (_, i) => i + 1
          );
        } else {
          this.toastService.showToast(response?.message || "Something went wrong, Please try again", "error");
        }
      },
      error: () => {
        this.toastService.showToast("Something went wrong, Please try again", "error");
      },
    });
  }



  goToPage(page: number) {
    if (page >= 1 && page <= this.pagination.totalPages) {
      this.getpluginDetails(page, this.pagination.pageSize); // Fetch data for the selected page
    }
  }


}
