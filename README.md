# Whatsup


## Een whatsapp kloon. Hoe werkt het?


### Registreren
Als je nog geen inloggegevens hebt kun je die maken door op het inlogscherm op 'Register' te klikken.  
Vul in: je e-mail adres, een wachtwoord en de naam die je wil gebruiken.  
Klik op 'Register' als je doorgaan wil met registreren. Je ziet dan weer het inlogscherm waar je met je e-mailadres en wachtwoord kunt inloggen.  

### Inloggen
Dit zijn de inloggegevens van enkele beschikbare gebruikers:

- Marc: info@marcbakker.com/welkom123
- Samuel: sarphatiagenda@gmail.com/welkom

### En dan...
Eenmaal ingelogd zie je een scherm met links 2 zijpanelen.  
Het 1e zijpaneel toont alle groepen. Klik op een groep en alle leden in die groep verschijnrn in het 2e zijpaneel.  
Zie je geen groepen? Dan kun je die aan maken door op de + knop linksonder te klikken.  

### Chatten! 
Type een bericht en alle leden van die groep zien het bericht zodra je op de > knop klikt. Jij ziet wat de andere leden typen.  

### Bonus: je chat vertalen
Met \<ISOlandcode>:\<ISOlandcode> in je tekst wordt je tekst vertaald via een online vertaal service. Dus met nl:en achter je tekst verschijnt je tekst in het engels.  

### Wat is er voor deze app gebruikt:
- Git / Github voor versiebeheer / remote repository beheer
- Vercel voor CI/CD straat en deployment main en develop
- Firestore authenticatie (mail/password)
- Firestore document-oriented database service in Google Cloud 
- Vercel omgevings variabelen (commit id van branch) gebruiken in een template;
- scss tokens voor styling in styles.scss
- sass css pre processor
- TailwindCSS voor styling
- *rxResource* & *linkedSignal* voor het creeeren en converteren van Obsrevables naar Signals
- path aliases (gedefinieerd in tsconfig)
- Route array met children en lazy loading van componenten
- Gebruik de URL voor state met *provideRouter(routes, withComponentInputBinding())* 
- authenticationGuard om niet - ingelogde gebruikers te redirecten naar login
- meerdere router-outlets
- useClass in provider object om dependencies conditioneel aan een token te koppelen.
- Vercel omgevingsvariabelen om gevoelige data (wachtwoorden, API keys) niet in de code op te nemen maar alleen in een environment.ts die nooit ge-commit wordt
- git-filter-repo om een repository van (per ongeluk gecommitte) bestanden te schonen:

#### Hoe filter je een repo met git-filter-repo:
Herschrijf de geschiedenis in een verse mirror-clone:

1. bash
1. git clone --mirror https://github.com/<user>/<repo>.git
1. cd <repo>.git
1. git filter-repo --invert-paths --use-base-name --path .env
1. git remote add origin https://github.com/<user>/<repo>.git   # filter-repo verwijdert de remote
1. git push --mirror origin

### Credits
Deze app is gemaakt met: 
- Angular 21
- Typescript 5.9.2
- Firestore noSQL document store
- TailwindCSS utility-first CSS framework
- NX Monorepo
- Playwright e2e testing framework


&copy; 2026 [Marc Bakker](mailto:webdev@marcbakker.com?subject=whatsup%20reactie)