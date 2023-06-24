import {AfterViewInit, Component, OnInit} from '@angular/core';
import {ActionService, DashboardService, LoginService, MenuService,UserDataService} from '../../_api';
import {Router,ActivatedRoute} from '@angular/router';
import {AuthIdentityService,HttpService,ToastrService} from '../../_services';
import swal from 'sweetalert2';

declare  var $;
@Component({
  selector: 'app-left-sidebar',
  templateUrl: './left-sidebar.component.html',
  styleUrls: ['./left-sidebar.component.css'],
  providers: [MenuService, DashboardService,LoginService,ActionService,UserDataService],
})
export class LeftSidebarComponent implements OnInit, AfterViewInit {

  mainMenuList: any;
  onLineClient: string;
  balancedt:any;
  userBalance: any;
  user: any;
  isEmpty = true;
  eventList: any = [];
  marketList: any = [];
  dataList: any = [];
  dataListFirst: any = [];
  cricketDataList: any = [];
  bannerUrl: string;
  searchUser: any;
  cUserData: any;
  isActiveTabs: string;
  searchUserData: any;
  searchUserError = false;
  userData: any;
  public isUserBalance: boolean = false;
  public isLoading: boolean = false;

  // tslint:disable-next-line:max-line-length
  constructor(
      private service: MenuService,
      private service2: DashboardService,
      private service3: ActionService,
      private service4: UserDataService,
      private activatedRoute: ActivatedRoute,
      private router:Router,
      private http: HttpService,
      private service5: LoginService) {
    const auth = new AuthIdentityService();
    this.isActiveTabs = 'cricket';
    if (auth.isLoggedIn()) {
      this.user = auth.getIdentity();
      this.activatedRoute.queryParams.subscribe(
        (res) => {
          if (res.back === 'home') {
            const slug = sessionStorage.getItem('slug'); this.isActiveTabs = slug;
            if (this.isActiveTabs === slug) { this.getDataList(slug); }
          }
        }
      )
    //  console.log(this.user);
    }
  }

  ngOnInit() {
    this.getMainMenuData();
    this.getBalance();
    this.getUserData();
    this.getDataList(this.isActiveTabs);
    this.getCricketDataList('all');
   // this.getMareketList();
  }

  ngAfterViewInit() {
  }

  async getMainMenuData() {
    await this.service.getList().subscribe(
      // tslint:disable-next-line:no-shadowed-variable
      (data) => {
  //console.log('Inside LeftSidebarComponent onSuccess this.mainMenuList:' + JSON.stringify( this.mainMenuList));
        this.onSuccess(data);
      },
      error => {
        // this.toaster.error('Error in Get MenuList Api !!', 'Something want wrong..!');
      });
  }
  async getMareketList() {
    await this.service.getListMarket().subscribe(
      // tslint:disable-next-line:no-shadowed-variable
      (data) => {
  //console.log('Inside LeftSidebarComponent onSuccess this.mainMenuList:' + JSON.stringify( this.mainMenuList));
        this.onSuccessMarket(data);
      },
      error => {
        // this.toaster.error('Error in Get MenuList Api !!', 'Something want wrong..!');
      });
  }
  onSuccessMarket(response) {
    //console.log('Inside LeftSidebarComponent onSuccessMarket this.mainMenuList:' + JSON.stringify(response));
  }
  onSuccess(response) {
    if (response.status !== undefined) {
      if (response.status === 1) {
        const data= this.http.stringDecryption(response.data);
        this.mainMenuList = data.list;
        this.onLineClient = data.onLineClient;
       
      }
       //console.log('Inside LeftSidebarComponent onSuccess this.mainMenuList:' + JSON.stringify( this.mainMenuList));
    }
  }
 gotoRoute(slug){
  /*this.router.navigate(['/dashboard/' + slug])
  .then(() => {
    window.location.reload();
  });*/
  this.router.navigateByUrl('/', { skipLocationChange: true })
  .then(() => this.router.navigate(['/dashboard/' + slug]));

 }
  

      async getUserData() {
        await this.service4.getUserData().subscribe(
            // tslint:disable-next-line:no-shadowed-variable
            (data) => {
                this.onSuccessUserData(data);
            },
            error => {
                // this.toaster.error('Error in Get User Data Api !!', 'Something want wrong..!');
            });
    }

    onSuccessUserData(response) {
        if (response.status !== undefined) {
            if (response.status === 1) {
              const data= this.http.stringDecryption(response.data);
                this.userData = data;
            
                //console.log('Inside getuserData of left sidebar component' + JSON.stringify(this.userData));
                
                window.localStorage.setItem('commentary', data.commentary);
                window.localStorage.setItem('lastcomm', data.lastcomm);
                window.localStorage.setItem('api_call_timing', JSON.stringify(data.api_call_timing));

                // if (!this.isDestroy) {
                //     const xhm1000 = setTimeout(() => { clearTimeout(xhm1000); this.getUserData(); }, 15000);
                // }
            }
        }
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
        this.service.allUserLogout().subscribe((res) => this.onSuccessUserLogout(res));
      }
    });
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

  onSuccessUserLogout(res) {
     //console.log('Inside LeftSidebarComponent onSuccessUserLogout res is:' +  JSON.stringify(res));
    if (res.status === 1) {
      this.getMainMenuData();
    }
  }

itemurl(res) {
     //console.log('Inside itemurl value res is:' + res);
  }


getBalance() {
  this.isLoading = true;
   this.service4.getUserBalance().subscribe(
      // tslint:disable-next-line:no-shadowed-variable
      (data) => {
this.onSuccessGetBalance(data)
      },
      error => {
        // this.toaster.error('Error in Get MenuList Api !!', 'Something want wrong..!');
      });  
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

  changeClass(id, title, selectedId, closeMenu) {
    $('.activemenu').removeClass('active');
    $('#' + selectedId).addClass('active');
    if (title === 'Downline List') {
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
closenav(){
    $('.topnav-menu').click();
}


  submitForm() {
    this.searchUser = $("#ipValue").val();
    if (this.searchUser) {
        const data = { username: this.searchUser };
        var encrypted= this.http.stringEncryption(data);
                 const data1= {data2:encrypted}
        this.service2.searchUserData(data1).subscribe((res) => this.onSearch(res));
    }
  }

  onSearch(res) {
    $('.modal-search-mobile').modal('show');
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


  async getDataList(type) {
    sessionStorage.setItem('slug', type)
    //this.spinner.show();
    await this.service2.getList(type).subscribe(
      // tslint:disable-next-line:no-shadowed-variable
      (data) => {
        this.onSuccessDataList(data,type);
      },
      error => {
        // this.toaster.error('Error in Get DataList Api !!', 'Something want wrong..!');
      });
  }

async getCricketDataList(type) {
    sessionStorage.setItem('slug', type)
    //this.spinner.show();
    await this.service2.getList(type).subscribe(
      // tslint:disable-next-line:no-shadowed-variable
      (data) => {
        this.onSuccessallDataList(data,type);
      },
      error => {
        // this.toaster.error('Error in Get DataList Api !!', 'Something want wrong..!');
      });
  }
  onSuccessallDataList(response,type){
    if (response.status !== undefined) {
      if (response.status === 1) {
        this.dataListFirst = this.dataList = [];
        const data= this.http.stringDecryption(response.data);
        if (data.length > 0) {
          this.dataList = data;
        }
       if (response.data.length > 0 && type === 'all') {
          this.dataListFirst = data;
        }
      }
      //console.log('Inside onSuccessDataList value of this.dataListFirst:' + JSON.stringify(this.dataListFirst));
    }
  }
  onSuccessDataList(response,type) {
    if (response.status !== undefined) {
      if (response.status === 1) {
        this.isEmpty = true;
        this.eventList = this.marketList = this.dataList = [];
        const data= this.http.stringDecryption(response.data);
        if (data.length > 0) {
          this.dataList = data;
        }
       if (response.data.length > 0 && type === 'all') {
          this.dataListFirst = data;
        }
        if (response.data.length > 0 && type === 'cricket') {
          this.cricketDataList = data;
        }

        if (response.userData) {
          this.cUserData = response.userData;
          // console.log(this.cUserData)
        }
        if (response.bannerUrl) {
          this.bannerUrl = response.bannerUrl;
        }
        if (response.slider) {
          sessionStorage.setItem('dash-slider', JSON.stringify(response.slider));
        }
        if (response.event && response.event.length > 0) {
          this.isEmpty = false;
          this.eventList = response.event;
        }

        if (response.sport.length > 0) {
          this.isEmpty = false;
          this.marketList = response.sport;
        }

      }
    }
    //this.spinner.hide();
  }
 


}


