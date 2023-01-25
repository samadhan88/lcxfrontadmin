// This file can be replaced during build by using the `fileReplacements` array.
// `ng build --prod` replaces `environment.ts` with `environment.prod.ts`.
// The list of file replacements can be found in `angular.json`.

export const environment = {
  production: false,
  version: '11.0.216',
  

   // baseUrl: 'http://65.0.199.160/DevLiveLineAdmin/public/api/',
   // base1Url: 'http://65.0.199.160/DevRoyalhubClient/public/api/',
   // base2Url: 'http://65.0.199.160/DevRoyalhubClient/public/api/',
   // base4Url: 'http://51.195.159.115:3000/master',
  // nodeUrl: ' https://odds.fancybet.io:8443/m/',
  
            // For production
            baseUrl: 'https://adminapi.fancybet.io/api/',  
            base1Url:'https://adminapi.fancybet.io/api/',   
            base2Url:'https://cliwebapi.fancybet.io/api/',
            base4Url: 'http://51.195.159.115:3000/master',
             nodeUrl :'https://odds.fancybet.io:8443/m/'
          
          
};

/*
 * For easier debugging in development mode, you can import the following file
 * to ignore zone related error stack frames such as `zone.run`, `zoneDelegate.invokeTask`.
 *
 * This import should be commented out in production mode because it will have a negative impact
 * on performance if an error is thrown.
 */
// import 'zone.js/dist/zone-error';  // Included with Angular CLI.
