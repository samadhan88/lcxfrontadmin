import {Component, OnDestroy, OnInit} from '@angular/core';
import {ActionService, DashboardService,MenuService,LoginService, UserDataService} from '../../_api/index';
import {AuthIdentityService, HttpService, ToastrService} from './../../_services/index';
import {Router} from '@angular/router';
import swal from 'sweetalert2';
import { CasinoProfitLossComponent } from 'src/app/theme/reports/casino-profit-loss/index.component';

declare var $;

@Component({
    selector: 'app-header',
    templateUrl: './header.component.html',
    styleUrls: ['./header.component.css'],
    providers: [LoginService, UserDataService, DashboardService, ActionService, AuthIdentityService]
})
export class HeaderComponent implements OnInit, OnDestroy {
    mainMenuList: any;
    onLineClient: string;
    searchUser: any;
    cUserData: any;
    searchUserData: any;
    searchUserError = false;
    userData: any;
    user: any;
    logoUrl: string;
    userBalance: any;
    systemId: string;
    public setlogo: string;
    private isDestroy: boolean = false;
    public isUserBalance: boolean = false;
    public isLoading: boolean = false;

    // tslint:disable-next-line:max-line-length
    constructor(
        private service: UserDataService,
        private service5: LoginService,
        private service2: DashboardService,
        private service3: ActionService,
        private service4: MenuService,
        private auth: LoginService,
        private route: Router,
        private authIdentity: AuthIdentityService,
        private http: HttpService,
        private toaster: ToastrService) {
            const auth1 = new AuthIdentityService();
            if (auth1.isLoggedIn()) {
                this.user = auth1.getIdentity();
            }
            this.logoUrl = this.http.themeDefaultSetting(this.http.operatorId).logo;
    }

    ngOnDestroy() {
        this.isDestroy = true;
    }
    ngOnInit() {
        this.systemId = window[ 'operatorId' ];
        this.getUserData();
        this.getBalance();
        this.getMainMenuData();
    }

    async getUserData() {
        await this.service.getUserData().subscribe(
            // tslint:disable-next-line:no-shadowed-variable
            (data) => {
                this.onSuccessUserData(data);
            },
            error => {
                // this.toaster.error('Error in Get User Data Api !!', 'Something want wrong..!');
            });
    }

    async getMainMenuData() {
        await this.service4.getList().subscribe(
          // tslint:disable-next-line:no-shadowed-variable
          (data) => {
      //console.log('Inside LeftSidebarComponent onSuccess this.mainMenuList:' + JSON.stringify( this.mainMenuList));
            this.onSuccessMenuList(data);
          },
          error => {
            // this.toaster.error('Error in Get MenuList Api !!', 'Something want wrong..!');
          });
      }

    onSuccessUserData(response) {
        if (response.status !== undefined) {
            if (response.status === 1) {
                const data= this.http.stringDecryption(response.data);
                this.userData = data;
            
                //console.log('Inside heder component value of this.userData:' + JSON.stringify(this.userData));
                
                window.localStorage.setItem('commentary', data.commentary);
                window.localStorage.setItem('lastcomm', data.lastcomm);
                window.localStorage.setItem('api_call_timing', JSON.stringify(data.api_call_timing));

                // if (!this.isDestroy) {
                //     const xhm1000 = setTimeout(() => { clearTimeout(xhm1000); this.getUserData(); }, 15000);
                // }
            }
        }
    }
    onSuccessMenuList(response) {
        if (response.status !== undefined) {
          if (response.status === 1) {
            const data= this.http.stringDecryption(response.data);
            this.mainMenuList = data.list;
           // console.log('Inside LeftSidebarComponent onSuccessMarket this.mainMenuList:' + JSON.stringify(this.mainMenuList));
            this.onLineClient = data.onLineClient;
           
          }
        //   console.log('Inside LeftSidebarComponent onSuccess this.mainMenuList:' + JSON.stringify( this.mainMenuList));
        }
      }
    getBalance() {
        this.isLoading = true;
        // this.isUserBalance = true;
        // if (this.isUserBalance) {
        //     const xhm5000 = setTimeout(() => { clearTimeout(xhm5000); this.isUserBalance = false; }, 5000);
        // }
        this.service.getUserBalance().subscribe((data) => this.onSuccessGetBalance(data));
    }

    UserLogout() {
        swal.fire({
          title: 'Logout  Users? ',
           text: 'Are you sure to logout?',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: 'green',
          cancelButtonColor: 'red',
          confirmButtonText: 'Confirm'
        }).then((result) => {
    
          if (result.value) {
              this.service5.doLogout().subscribe((res) => {
                        localStorage.clear();
                        sessionStorage.clear();
                      
            });
          }
        });
      }
      allUserLogout() {
        swal.fire({
          title: 'Logout All Users? ',
          // text: 'Are you sure to logout?',
          icon: 'warning',
          showCancelButton: true,
          confirmButtonColor: 'green',
          cancelButtonColor: 'red',
          confirmButtonText: 'Confirm'
        }).then((result) => {
          if (result.value) {
            this.service4.allUserLogout().subscribe((res) => this.onSuccessUserLogout(res));
          }
        });
      }
      onSuccessUserLogout(res) {
        //console.log('Inside LeftSidebarComponent onSuccessUserLogout res is:' +  JSON.stringify(res));
       if (res.status === 1) {
         this.getMainMenuData();
       }
     }

    onSuccessGetBalance(response) {
        if (response.status === 1) {
            this.isLoading = false;
            const data= this.http.stringDecryption(response.data);
            this.userBalance = data;
            this.isUserBalance = true;
            if (this.isUserBalance) {
                const xhm5000 = setTimeout(() => { clearTimeout(xhm5000); this.getBalance();}, 5000);
            }
        }
    }

    logout() {
        swal.fire({
            title: 'Are you sure to logout?',
            // text: 'Are you sure to logout?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: 'green',
            cancelButtonColor: 'red',
            confirmButtonText: 'confirm'
        }).then((result) => {
            if (result.value) {
                this.auth.doLogout().subscribe((res) => this.onSuccessLogout(res));
            }
        });
    }

    onSuccessLogout(res) {
        this.authIdentity.logOut(this.route);
    }

    submitForm() {
        this.searchUser = $('.user-search-val').val();
        if (this.searchUser) {
            const data = { username: this.searchUser };
            var encrypted= this.http.stringEncryption(data);
                 const data1= {data2:encrypted}
            this.service2.searchUserData(data1).subscribe((res) => this.onSearch(res));
        }
    }

    onSearch(res) {
        $('.modal-search-desktop').modal('show');
        $('body').removeClass('modal-open');
        if (res.status === 1 && res.data != null) {
            this.searchUserError = false;
            const data= this.http.stringDecryption(res.data);
            this.searchUserData = data;
        } else {
            this.searchUserError = true;
            this.searchUserData = undefined;
        }
    }

    doStatusUpdate(uid, typ) {
        swal.fire({
            title: 'Are you sure to change this status ?',
            // text: 'Are you sure to logout?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: 'green',
            cancelButtonColor: 'red',
            confirmButtonText: 'confirm'
        }).then((result) => {
            if (result.value) {
                if (typ === 1) {
                    this.service3.doBlockUnblock(uid).subscribe((res) => this.onSuccessStatusUpdate(res));
                } else {
                    this.service3.doLockUnlock(uid).subscribe((res) => this.onSuccessStatusUpdate(res));
                }
            }
        });
    }

    doStatusDelete(uid) {
        swal.fire({
            title: 'Are you sure to delete ?',
            // text: 'Are you sure to logout?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: 'green',
            cancelButtonColor: 'red',
            confirmButtonText: 'confirm'
        }).then((result) => {
            if (result.value) {
                this.service3.doDelete(uid).subscribe((res) => this.onSuccessStatusUpdate(res));
            }
        });
    }

    onSuccessStatusUpdate(res) {
        if (res.status === 1) {
            this.submitForm();
        }
    }
    onSuccessMarket(response) {
        console.log('Inside LeftSidebarComponent onSuccessMarket this.mainMenuList:' + JSON.stringify(response));
      }
      onSuccess(response) {
        if (response.status !== undefined) {
          if (response.status === 1) {
            this.mainMenuList = response.data.list;
            this.onLineClient = response.data.onLineClient;
           
          }
        //   console.log('Inside LeftSidebarComponent onSuccess this.mainMenuList:' + JSON.stringify( this.mainMenuList));
        }
      }
      changeClass(id, title, selectedId, closeMenu) {
        $('.activemenu').removeClass('active');
        $('#' + selectedId).addClass('active');
        if (title === 'Level') {
            $('.inActivegroup').toggle();
            $('.reportsgroup').hide();
            $('.manage-system').hide();
        } else if (title === 'Accounting') {
            $('.reportsgroup').toggle();
            $('.inActivegroup').hide();
            $('.manage-system').hide();
        } else if (title === 'White Label') {
            $('.manage-system').toggle();
            $('.inActivegroup').hide();
            $('.reportsgroup').hide();
        } else {
            $('.reportsgroup').hide();
            $('.inActivegroup').hide();
            $('.manage-system').hide();
        }
    
        if ( closeMenu ){
          $('.topnav-menu').click();
        }
      }
      changeSubClass(selectedId) {
        $('.activemenu').removeClass('active');
        $('#' + selectedId).addClass('active');
    
        $('.topnav-menu').click();
      }
      itemurl(res) {
        console.log('Inside itemurl value res is:' + res);
     }
     closenav(){
        $('.topnav-menu').click();
    }
}
