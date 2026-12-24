# RC Setlist: user manual

RC Setlist is an app that drives Ableton Live song by song: you see the setlist, you play, you jump between sections and you send the stage screen to your phone. It runs next to Live, on the same computer.

## Install {#instalar}

You need Ableton Live and Windows or macOS 13 or newer.

### On Windows {#instalar-windows}

1. Download `RC-Setlist-Setup-<version>.exe` and double click it.
2. If the SmartScreen warning appears, click More info and then Run anyway.
3. Accept the agreement, choose the folder and click **Install**.
4. On the first launch, Windows asks about the firewall. Click Allow. Until you answer, the app window stays black.

### On the Mac {#instalar-mac}

1. Download `RC-Setlist-Mac-arm64.zip` if the Mac is Apple silicon, or `RC-Setlist-Mac-x64.zip` if it is Intel.
2. Unzip it and drag RC Setlist.app into Applications.
3. Open the app once. macOS blocks it, because the app is not notarized by Apple.
4. Go to System Settings > Privacy & Security and click Open Anyway. The button shows up for about one hour after the attempt, and the Mac asks for the login password.

If macOS says the app is damaged, open Terminal, run this command and open the app again:

```
xattr -cr "/Applications/RC Setlist.app"
```

We have not tested the app with Live on a Mac yet, and we have not opened the Intel version on a Mac.

## Connect the app to Live {#ligar-no-live}

The app talks to Live through a script called RC Bridge, which comes with it. If the licence screen shows the first time, activate your key first: see [Activate the licence](#ativar). Then the setup opens by itself. To go back to it, open **Settings**, on the wrench icon, and tap **Set up Live**.

1. Click **Set up now**.
2. On the **Install the RC Bridge** step, click **Install** and then **Next**.
3. Open Live, or restart it if it was already open.
4. In Live, go to Settings > Link, Tempo & MIDI. Under Control Surface, choose RCBridge and leave Input and Output on None.
5. Go back to the app, click **Test the connection now** and then **Next**.
6. If the computer asks, allow access to the private network, which the phones use. Click **Done**.

![The Live setup, opened from the app](img/configurar.png)

The dot at the top right of the window turns green when Live answers. With two computers, it turns orange if the other one drops. Click it to see the state of Live and of the other computers.

## Mark the songs in Live {#marcar}

You mark the songs in Live itself, and the app reads the marks.

### In the Arrangement {#marcar-arrangement}

1. Create a locator at the start of each song, with its name.
2. To mark a section, create a locator with the song name, the `>` sign and the section name, such as `Clear Night > Chorus`. Inside the song, `> Chorus` works too.
3. In the app, open **Show** and tap the reload button, to the right of **Count-in**. If it says **No song in the set**, check the names of the locators in Live and reload.

A word in brackets in the locator name tells the app what to do when Live reaches that point:

| In the locator name | What happens |
| --- | --- |
| `[loop]` | Repeats the section until you move on. |
| `[loop 2x]` | Plays the section twice in total. |
| `[stop]` | Stops Live there. |
| `[next]` | Goes to the next song of the setlist. |
| `[skip]` | Jumps to the next section or song. |
| `[click]` and `[click off]` | Turns the metronome on and off. |
| `[bpm 120]` | Changes the tempo. To change it at the moment of the jump, turn on **Set Live tempo on jump**, in **Settings**. |

You can also choose most of this in the song sheet, without writing the tags. See [Edit a song](#editar).

### In Session View {#marcar-session}

In the **Session** tab, choose **Session View**. Each scene with clips becomes a song, with the same naming rules, and you do not need locators. Jumping to a song fires the scene. The app remembers the choice for each Live Set.

The tab lists the scenes, with the number and the length of each one. With Live stopped, tap a scene to say what it is: **Song**, **Section of the song above** or **Leave out**. This changes the scene name in Live, and **Undo**, which shows for a few seconds, puts the old name back. If scenes carry the name of the song above them, as in `Clear Night` and `Clear Night Solo`, tap **Make sections** to change them all at once.

- `[stop]` stops all clips when the clip of the scene ends. `[stop 2b]` stops after 2 beats, and `[stop 3s]`, after 3 seconds.
- `[next]` fires the scene of the next song in the setlist when the clip of the scene ends. `[next 1.5s]` waits one and a half seconds first.
- `[loop]` does not work in Session View.

![The Session tab, with the Live scenes as the setlist](img/session.png)

To go back to locators, choose **Arrangement**.

## Play the show {#tocar}

The **Show** tab shows the song, the section that plays, the next one, the tempo, the bar and the beat.

1. Tap a song or a section to jump to it. While Live is playing, the jump waits for the global quantization.
2. Tap play to start.
3. To stop or to change song and section with the bottom buttons, hold the button for half a second. A quick tap does nothing, to avoid accidents, and the app shows **Hold to confirm**.

![The Show tab, with the playing song and its sections](img/show.png)

Above the transport buttons are:

- **Guide**, which turns the guide track on and off. Choose the track in **Settings**, under **Guide track**.
- **Click**, which turns the Live metronome on and off.
- **Count-in**, which, when on, counts one bar before playing when Live is stopped. It starts off.
- The reload button, which reads the Live marks again.

At the top of the window, the pencil switches between **Show** and **Edit**. In **Show**, the list follows the song that plays. The lock locks the panel, so nobody bumps it.

## Build the setlists {#setlists}

A setlist is an order of the songs in the Set open in Live. You can have several, one for each show. Stop Live before you create, choose, rename, delete or restore one.

1. In the **Setlists** tab, tap **New setlist** and give it a name.
2. Open the three-dot menu of the setlist and choose **Use in the show**.
3. Open the setlist and drag the songs by the handle to change the order.

![The Setlists tab](img/setlists.png)

The order applies to the next and previous buttons of the app. Live on its own keeps playing its timeline: to make it follow the setlist, put `[next]` on a locator at the end of each song.

The same menu has **Rename** and **Delete**. The setlist in use cannot be deleted. A deleted setlist goes to **Deleted** and comes back with **Restore**. **Export CSV** and **Colour as a rainbow** apply to the setlist in the show.

To take the setlists to another computer:

1. In the setlist menu, choose **Export setlist (package)**. The `.rcsetlist` file carries every setlist of the Set, with colours, notes and lyrics.
2. Copy the file and the Live Set to the other computer, and open the Set there.
3. In **Setlists**, tap **Import** and **Choose a file…**.
4. On the imported setlist, choose **Use in the show**.

## Edit a song {#editar}

1. In the **Show** tab, tap the pencil to enter **Edit**.
2. Double-click a song or a section. Its sheet opens.
3. Change what you want and tap **Save**.
4. In Live, save the Set: the name and the tags are kept in the locator.

![The sheet of a song](img/ficha.png)

In the sheet of a song you change the name, the colour, the tempo, the click and the notes, and **Lyrics** opens the lyrics window. The sheet of a section has the name, the tempo, the click, the **Loop** and **Jump to**. In both, under **When it ends**, **Stop** stops Live when it reaches this marker, and **Skip this** jumps to the next one.

The name cannot have brackets or the `>` sign, because the app uses them in the marks. In Session View, change the scene names and tags in Live itself: the sheet only keeps the colour and the notes.

## Use the phone on stage {#celular}

The phone can drive the show or only show what is playing. It connects to the computer over the local network, with no internet, and the page opens in the browser.

### Connect {#celular-como-controle}

1. Connect the phone to the same network as the computer.
2. Open **Network**, on the Wi-Fi icon. Under **Phone**, choose **Control** or **Display**.
3. Scan the QR code with the phone camera.

**Control** shows the setlist and the transport. **Display** is the stage screen: it shows the song and the next one, the current section and the next one, the tempo, the bar, the click and the lyrics, with the line being sung marked. The address is also written under the QR code. Do not publish that address: anyone on the same network with it can drive the show.

![The phone in control of the show, with the setlist and the transport](img/celular-controle.png)

![The stage screen on the phone, with the song, the section and the lyrics](img/celular-display.png)

### Install the certificate {#instalar-o-certificado}

The first time, the browser warns that the page is not secure. To make the warning go away, install the computer certificate, once on each device.

1. Under **Network > Address and certificate**, tap **Install on the phone**.
2. Scan the certificate QR code with the camera.
3. Download `RC-Setlist-CA.crt` and install it.

On Android, install it from the device Settings: search for "CA certificate" and choose Install a certificate > CA certificate. Tap Install anyway and choose the file in Downloads.

On iPhone, allow the profile download, open Settings > Downloaded Profile and tap Install. Then open Settings > General > About > Certificate Trust Settings and turn on RC Setlist local CA.

## Write and mark the lyrics {#letras}

The lyrics open in a window of their own, so the play button stays at hand. Live must be connected. In **Setlists**, open the setlist in use, tap **Lyrics** and choose the song. The **Lyrics** button in the song sheet leads to the same place.

1. Paste the lyrics, one line per verse, and click **Done**. If the song already has lyrics, click **Edit text** first.
2. Time the first line and a few others, as explained below.
3. Click **Fill the gaps** to spread the time over the lines that are missing it.
4. Check them and click **Save**.

The lyrics can also have no times at all: paste them, click **Done** and **Save**, and on the display they roll along with the song. On the phone, a finger moves the lyrics and the roll goes on from where you left them. With times on only some lines the lyrics do not save, and they stay as a **Draft** on this computer.

![The lyrics window, with the lines and the times](img/letras.png)

### Mark the lines {#marcar-as-linhas}

In **Listening** mode, with the song playing, press **Space** the moment the line comes in. **Backspace** clears the time of the line above and goes back to it, and the arrow keys choose the line. **Play from the top** starts the song again. On a phone or tablet, use the **Mark** and **Undo** buttons.

In **Without listening** mode, open a section and click the bar where the line comes in. For a beat inside the bar, type it in the box beside the line: `17.3` is the third beat of bar 17, counted from the start of the song.

## Two computers at the show {#computadores}

The second computer can follow the first, with the same Set open on both. The one in charge is the **Master**, and the one that follows is the **Slave**. Both must be on the same network, with the server running in **Network > Server**.

1. On the second computer, open **Network > Computers** and choose **Slave** next to **This computer**.
2. On the first, which stays as **Master**, find the other one under **Ready to pair** and click **Make slave**.
3. If it does not appear, look at the address under **This computer** on the slave. On the master, type that address in **Slave address** and click **Pair**.

In **Follows**, on the slave, choose what it follows: **All**, only the **Transport**, or **Independent**, to navigate on its own. In **All** and **Transport**, the transport and the jumps of the slave are locked.

![The Network tab, with the computers of the show](img/rede.png)

## MIDI and keyboard shortcuts {#atalhos}

Under **Settings > Shortcuts**, **MIDI** and **Keyboard** open the six moves of the show: play, stop, next section, previous section, next song and previous song.

1. Open **Settings > Shortcuts > Keyboard** or **MIDI**.
2. Press **Learn** on the row of the move. The button changes to **Listening…**.
3. Press the key or the control.

To give up, click **Listening…** again. Keyboard shortcuts only work with the app window in focus and no sheet open.

To delete a shortcut, press **Clear** on the row. In **MIDI**, the **MIDI input** row chooses which device the app listens to.

## Activate your licence {#ativar}

The app costs US$19.90, in one payment. The same key works on Windows and on the Mac, on one computer. The purchase is on the [RC Setlist page](https://gabworm.gumroad.com/l/rc-setlist), and the [free trial](https://gabworm.gumroad.com/l/rc-setlist-trial) lasts 10 days.

### Activate a paid key {#ativar-uma-chave-paga}

1. Get the key from the purchase receipt.
2. Open **Settings > Licence**.
3. Paste the key in the **Licence key** field.
4. Click **Activate**.

Activation talks to the licence server, so it needs internet. The screen shows the state: **Activated**, **Trial**, **Trial ended** or **Not activated**.

![The licence sheet, with the state of the key](img/licenca.png)

### Use the free trial {#usar-o-teste-gratis}

In the licence sheet, click **Free trial**. The app opens the trial page on Gumroad, a separate product, with a separate key. Get the key from the receipt and activate it on the same computer.

The trial lasts 10 days from the first activation and works on one computer only. The licence screen shows how many days are left. If it ends in the middle of the show, the window shows the licence over everything and the phones lose the connection, so check the date before. Your setlists and lyrics stay saved.

### Move to another computer {#trocar-de-computador}

Paste the paid key on the new computer and click **Activate**. The licence moves to it, and the old computer stops working within 14 days. You can do this once every 30 days. If you need it sooner, write to gabwormtrad@gmail.com. The trial key does not move between computers.

### Work without internet {#trabalhar-sem-internet}

After activating, you can play without internet. When there is internet, the app renews the licence every seven days. A network failure does not remove the licence right away, but it has an expiry date: if it expires, the app locks and the phones lose the connection until it reaches the server. Before a long trip without internet, open the app once while connected.

## Problems {#problemas}

### Live does not answer {#live-nao-responde}

1. Under **Settings > Live**, click **Test**. The line shows **RC Bridge is not answering** or **connected to Live**.
2. To copy the script, click **Install** or **Reinstall**. The app says **RC Bridge installed. Restart Live.**
3. Open or restart Live. Under **Settings > Link, Tempo & MIDI > Control Surface**, choose **RCBridge**. Leave **Input** and **Output** at **None**.

Until Live answers, the **Show** tab shows **No connection to Live**.

### The phone does not open the page {#celular-nao-abre-a-pagina}

1. Check **Network > Server**: the state is **Running** or **Stopped**. If it is stopped, click **Start**.
2. Connect the phone to the same network as the computer and use, in **Network**, an address the phone can reach.
3. Scan the QR code again.

### The browser warns about the certificate {#o-navegador-avisa-do-certificado}

Install the computer certificate on the device. The steps are in [Install the certificate](#instalar-o-certificado).

### The port is already in use {#a-porta-ja-esta-em-uso}

The default server port is `4454` and the certificate port is `4455`. Close the program that is using the port shown in the message and open RC Setlist again.

### The app window stays black {#a-janela-do-app-fica-preta}

Windows is waiting for your answer about the firewall. Look for the warning behind the other windows and click Allow.

### The key is in use on another computer {#a-chave-esta-em-uso-em-outro-computador}

The key changed computer less than 30 days ago, or it is a trial key, which does not move. Write to gabwormtrad@gmail.com and ask for the release, without sending the key.

### The setlists disappear when I open another Set {#o-setlist-fica-vazio-depois-de-abrir-outro-set}

Each Live Set has its own setlists. Open the Set you want, keep Live stopped and wait for the app to recognize the project. To see the old ones, open the old Set.

When you save the Set under another name, the setlists go along if all the songs are still in it.

On Mac, the app needs the Accessibility permission to read the title of the Live window: open System Settings > Privacy & Security > Accessibility and allow RC Setlist. If the Mac asks for permission to control System Events, allow it too.

## Questions {#duvidas}

### Can I move to another computer? {#duvida-computador}

Yes, once every 30 days. Paste the paid key on the new computer and click **Activate**. See [Move to another computer](#trocar-de-computador).

### How does the free trial work? {#duvida-teste}

It is 10 days from the first activation, on one computer only. The key comes from the [trial page](https://gabworm.gumroad.com/l/rc-setlist-trial). When the trial ends, the app shows **Trial ended**, the licence screen covers the window and the phones lose the connection. Your data stays saved.

### Do I need internet on stage? {#duvida-internet}

No, if the licence is up to date. The phone and the computers talk over the local network. The internet is for activating and renewing the licence, looking for new versions and sending reports.

### What if the network drops in the middle of the show? {#duvida-rede}

The stage screen warns and tries to come back on its own. If Live stops answering, the app shows **No connection to Live** and reconnects when Live comes back. Nothing is lost: setlists, lyrics and options are on the computer.

### Does the app touch my Live set? {#duvida-set}

When you edit, yes. The name, the loop, the click and the tempo you change in the sheet of a song are written to the Live locator, so save the Set afterwards. Setlists, colours, notes and lyrics stay in the RC Setlist data. During the show, the app plays, stops, jumps, turns the metronome on and off, and mutes or opens the guide track. With **Set Live tempo on jump** on, each jump also changes the Live tempo.

### Can I use two computers? {#duvida-dois}

Yes. One is the master and the other is the slave. Under **Network > Computers**, choose the role of each one and what the slave follows: **All**, **Transport** or **Independent**.

### Can two Live Sets have the same name? {#duvida-nome-do-set}

Give each Live Set its own name. RC Setlist can tell your Sets apart only by their file name, so two Sets called the same, even in different folders, share the same setlists.

### How do I back up the setlists? {#duvida-backup}

The app keeps copies by itself. To go back to one, stop Live, open **Setlists > Backups** and choose the date. The order, colours, notes and lyrics go back to that day, and the app first keeps a copy of how it is now.

To have a copy outside this computer, open the menu of a setlist and choose **Export setlist (package)**. The `.rcsetlist` file carries every setlist of the Set, with colours, notes and lyrics. Keep it together with the Live Set. To recover, open the Set and use **Setlists > Import**.

### How do I undo an edit? {#duvida-desfazer}

The app has no undo button for the setlists. Go back to a copy in **Setlists > Backups**. A deleted setlist goes to **Deleted** and comes back with **Restore**. In the lyrics, while listening, **Backspace** clears the time of the line above the chosen one.

### Which Live edition does the app work with? {#duvida-edicao}

The app works with any Live that has the Control Surface option in its settings. The RC Setlist extension for Live is another program, free, and it needs Live 12 Suite Beta.

### What leaves my computer? {#duvida-privacidade}

The key, to activate and renew the licence, the check for a new version and the reports you send. If you turn on **Send failures automatically**, the app sends the errors and the last log lines without asking each time. Your setlists and lyrics only go to the phones and computers on your network.

### Does it work on the Mac? {#duvida-mac}

The app has versions for Apple silicon and for Intel and needs macOS 13 or newer. We have not tested it with Live on a Mac yet, so use the free trial to check it on yours. The install is in [On the Mac](#instalar-mac).

## Update, uninstall and where the data lives {#atualizar}

### Update the app {#atualizar-o-app}

When there is a new version, the **New version available** row shows in **Settings > Help and information**.

1. Click it and then **Update now**.
2. If, on Mac, the app opens a folder with the new version, quit RC Setlist and replace the app in the Applications folder. We have not tested the update on a Mac yet: if it does not work, download the new zip from your [Gumroad library](https://app.gumroad.com/library) and replace the app.

Setlists, lyrics, options and licence stay.

### Uninstall the app {#desinstalar-o-app}

On Windows, open the list of installed programs in the Windows Settings and uninstall **RC Setlist**. On the Mac, drag RC Setlist.app from Applications to the Trash.

Your setlists, lyrics and the licence stay in the data folder, for a new install. To delete everything, delete that folder too. The RC Bridge stays in the Live User Library, in Remote Scripts, in the `RCBridge` folder.

### Where the data lives {#onde-ficam-os-dados}

The app keeps everything in a single folder:

- On Windows: `%APPDATA%\RC Setlist`.
- On macOS: `~/Library/Application Support/RC Setlist`.

The exported setlists stay in the `packages` folder, inside it. The path shows in **Settings > About**, under **Data folder**.

## Help {#ajuda}

1. Open **Settings > Help and information > Report a problem**.
2. Describe what happened and check the data on the screen.
3. Click **Send** to send the report to support, or **Copy** to paste it into an email to gabwormtrad@gmail.com.

The report does not carry your key or your emails, but it may contain the name of a song. Everything shows on the screen before you send it. For licence questions, write to the same address and do not send the key.

**Send failures automatically**, under **Settings > Options**, only stays on if you allow it.
