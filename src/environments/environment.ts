// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  version: '11.0.216',
  
// For Test
//baseUrl: 'http://18.138.99.33/mazaadminapi/public/api/',  
//base1Url:'http://18.138.99.33/mazaadminapi/public/api/',   
//base2Url:'https://api.lcx247.live/api/',
//base4Url: 'http://51.195.159.115:3000/master',
 //nodeUrl :'https://fglliveodds8443.lcx247.live/m/',

          // For production
          //baseUrl: 'https://adminapi.lcx247.live/api/',  
          //base1Url:'https://adminapi.lcx247.live/api/',   
          //base2Url:'https://api.lcx247.live/api/',
          //base4Url: 'http://51.195.159.115:3000/master',
           //nodeUrl :'https://fglliveodds8443.lcx247.live/m/',

  // For development
    baseUrl: 'https://stagingadminapi.7wickets.io/api/',
    base1Url: 'https://gameapi.lcx247.live/api/',
    base2Url: 'https://gameapi.lcx247.live/api/',
   base4Url: 'http://51.195.159.115:3000/master',
   nodeUrl: ' https://7wickets.io:8443/m/',
  
};

/*
http://65.0.199.160/DevRoyalhubClient/public/api/get-Event-Data-Cricket
http://65.0.199.160/DevLiveLineAdmin/public/api/menu-list
http://65.0.199.160/DevLiveLineAdmin/public/api/dashboard/market-list
http://65.0.199.160/DevLiveLineAdmin/public/api/dashboard/block-unblock/marketType/8
http://65.0.164.97:3000/app/'
https://api.fancybet.io/api/dashboard-detail/1629891191?tnp=cmySYK1630666327657
check this api 
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
"http://65.0.199.160/DevLiveLineAdmin/public/api/add-Events"
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
