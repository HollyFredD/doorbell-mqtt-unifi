"use strict";

/* ---------- i18n (fr, en, de, nl, ja) ---------- */
const SUPPORTED_LANGS = ["fr","en","de","nl","ja"];
const LANG_INDEX = {fr:0, en:1, de:2, nl:3, ja:4};
const TR = {
  "app.title": ["Unifi G4 Doorbell manager","Unifi G4 Doorbell manager","Unifi G4 Doorbell manager","Unifi G4 Doorbell manager","Unifi G4 Doorbell manager"],
  "app.subtitle": ["Image et sonnerie du doorbell","Doorbell image & ringtone","Türklingel-Bild & Klingelton","Deurbelafbeelding & beltoon","ドアベルの画像とチャイム"],
  "lang.label": ["Langue","Language","Sprache","Taal","言語"],
  "footer.github": ["Code source sur GitHub","Source code on GitHub","Quellcode auf GitHub","Broncode op GitHub","GitHubでソースコードを見る"],
  "common.cancel": ["Annuler","Cancel","Abbrechen","Annuleren","キャンセル"],
  "common.undo": ["Annuler","Undo","Rückgängig","Ongedaan maken","元に戻す"],
  "common.create": ["Créer","Create","Erstellen","Aanmaken","作成"],
  "common.save": ["Enregistrer","Save","Speichern","Opslaan","保存"],
  "common.delete": ["Supprimer","Delete","Löschen","Verwijderen","削除"],
  "common.remove": ["Retirer","Remove","Entfernen","Verwijderen","削除"],
  "common.close": ["Fermer","Close","Schließen","Sluiten","閉じる"],
  "common.rename": ["Renommer","Rename","Umbenennen","Hernoemen","名前を変更"],
  "common.image": ["image","image","Bild","afbeelding","画像"],
  "common.images": ["images","images","Bilder","afbeeldingen","画像"],
  "common.frame": ["frame","frame","Frame","frame","フレーム"],
  "common.frames": ["frames","frames","Frames","frames","フレーム"],
  "common.file": ["fichier","file","Datei","bestand","ファイル"],
  "common.files": ["fichiers","files","Dateien","bestanden","ファイル"],
  "common.volume": ["Volume","Volume","Lautstärke","Volume","音量"],
  "header.profileAria": ["Profil","Profile","Profil","Profiel","プロフィール"],
  "btn.new": ["Nouveau profil","New profile","Neues Profil","Nieuw profiel","新しいプロフィール"],
  "btn.readDoorbell": ["Lire les infos du carillon (nouveau profil)","Read doorbell settings (new profile)","Doorbell-Einstellungen lesen (neues Profil)","Deurbelgegevens lezen (nieuw profiel)","ドアベル設定を読み込む（新規プロフィール）"],
  "btn.readDoorbellShort": ["Lire les infos du carillon","Read doorbell settings","Doorbell-Einstellungen lesen","Deurbelgegevens lezen","ドアベル設定を読み込む"],
  "btn.rename": ["Renommer le profil","Rename profile","Profil umbenennen","Profiel hernoemen","プロフィール名を変更"],
  "btn.package": ["Importer / exporter un profil","Import / export profile","Profil importieren / exportieren","Profiel importeren / exporteren","プロフィールのインポート/エクスポート"],
  "btn.delete": ["Supprimer le profil","Delete profile","Profil löschen","Profiel verwijderen","プロフィールを削除"],
  "btn.settings": ["Réglages","Settings","Einstellungen","Instellingen","設定"],
  "actions.save": ["Enregistrer","Save","Speichern","Opslaan","保存"],
  "actions.sync": ["Synchroniser avec le carillon","Sync with doorbell","Mit der Türklingel synchronisieren","Synchroniseren met deurbel","ドアベルと同期"],
  "actions.saving": ["Enregistrement…","Saving…","Speichern…","Opslaan…","保存中…"],
  "actions.syncing": ["Synchronisation…","Syncing…","Synchronisieren…","Synchroniseren…","同期中…"],
  "status.noProfile": ["Aucun profil","No profile","Kein Profil","Geen profiel","プロフィールなし"],
  "status.unavailable": ["Statut indisponible","Status unavailable","Status nicht verfügbar","Status niet beschikbaar","状態を取得できません"],
  "status.notSynced": ["Non synchronisé","Not synced","Nicht synchronisiert","Niet gesynchroniseerd","未同期"],
  "status.checking": ["Vérification…","Checking…","Wird geprüft…","Controleren…","確認中…"],
  "status.synced": ["Synchronisé","Synced","Synchronisiert","Gesynchroniseerd","同期済み"],
  "status.unknown": ["Statut inconnu","Unknown status","Unbekannter Status","Onbekende status","状態不明"],
  "status.legacyNote": ["La méthode « héritage » ne permet pas de comparer le carillon.","The “legacy” method cannot compare the doorbell.","Mit der Methode „Erbe“ kann die Türklingel nicht verglichen werden.","Met de ‘erfgoed’-methode kan de deurbel niet worden vergeleken.","「レガシー」方式ではドアベルと比較できません。"],
  "status.legacyUnavailable": ["Indisponible avec la méthode héritage","Unavailable with legacy method","Mit der Erbe-Methode nicht verfügbar","Niet beschikbaar met erfgoedmethode","レガシー方式では利用不可"],
  "status.syncedNote": ["Le profil correspond à ce qui est sur le carillon.","This profile matches what is on the doorbell.","Das Profil entspricht dem Stand der Türklingel.","Het profiel komt overeen met de deurbel.","プロフィールはドアベルの内容と一致しています。"],
  "status.notSyncedDirty": ["Modifications locales non envoyées.","Local changes not sent yet.","Lokale Änderungen wurden noch nicht gesendet.","Lokale wijzigingen zijn nog niet verzonden.","ローカルの変更はまだ送信されていません。"],
  "status.notSyncedDifferent": ["Le carillon affiche autre chose.","The doorbell shows something else.","Die Türklingel zeigt etwas anderes an.","De deurbel toont iets anders.","ドアベルには別の内容が表示されています。"],
  "empty.title": ["Aucun profil","No profile","Kein Profil","Geen profiel","プロフィールなし"],
  "empty.desc": ["Créez un profil pour choisir une image et une sonnerie.","Create a profile to choose an image and a ringtone.","Erstellen Sie ein Profil, um Bild und Klingelton zu wählen.","Maak een profiel om een afbeelding en beltoon te kiezen.","プロフィールを作成して画像と着信音を選びましょう。"],
  "empty.new": ["Nouveau profil","New profile","Neues Profil","Nieuw profiel","新しいプロフィール"],
  "image.title": ["Image de l’écran","Screen image","Bildschirmbild","Schermafbeelding","画面の画像"],
  "image.subtitle": ["Animation affichée sur le carillon","Animation shown on the doorbell","Auf der Türklingel angezeigte Animation","Animatie op de deurbel","ドアベルに表示されるアニメーション"],
  "image.none": ["Aucune image sur l'écran","No image on the screen","Kein Bild auf dem Bildschirm","Geen afbeelding op het scherm","画面に画像がありません"],
  "image.change": ["Changer l'image","Change image","Bild ändern","Afbeelding wijzigen","画像を変更"],
  "image.prepare": ["Préparer une image","Prepare an image","Bild vorbereiten","Afbeelding voorbereiden","画像を準備"],
  "image.meta": ["{file} — {count} {unit} · {dur} s","{file} — {count} {unit} · {dur} s","{file} — {count} {unit} · {dur} s","{file} — {count} {unit} · {dur} s","{file} — {count} {unit} · {dur} 秒"],
  "image.duration": ["Durée d’affichage","Display time","Anzeigedauer","Weergaveduur","表示時間"],
  "image.durationHint": ["Durée totale de l’animation ({detail}). Le nombre d’images est détecté automatiquement.","Total animation duration ({detail}). Frame count is detected automatically.","Gesamtdauer der Animation ({detail}). Die Bildanzahl wird automatisch erkannt.","Totale animatieduur ({detail}). Het aantal frames wordt automatisch gedetecteerd.","アニメーションの合計時間（{detail}）。フレーム数は自動検出されます。"],
  "image.detailImages": ["{n} images","{n} images","{n} Bilder","{n} afbeeldingen","{n} 画像"],
  "image.detailFps": ["{fps} image/s","{fps} img/s","{fps} Bilder/s","{fps} afb./s","{fps} 画像/秒"],
  "sound.title": ["Sonnerie","Ringtone","Klingelton","Beltoon","着信音"],
  "sound.subtitle": ["Son joué quand on sonne au carillon","Sound played when the doorbell rings","Ton beim Klingeln der Türklingel","Geluid bij aanbellen op de deurbel","ドアベルが鳴る時の音"],
  "sound.none": ["Aucune sonnerie","No ringtone","Kein Klingelton","Geen beltoon","着信音なし"],
  "sound.listen": ["Écouter","Listen","Anhören","Beluisteren","試聴"],
  "sound.stop": ["Arrêter","Stop","Stopp","Stoppen","停止"],
  "sound.change": ["Changer la sonnerie","Change ringtone","Klingelton ändern","Beltoon wijzigen","着信音を変更"],
  "sound.hint": ["Fichier OGG ou WAV (moins de 1 Mo).","OGG or WAV file (under 1 MB).","OGG- oder WAV-Datei (unter 1 MB).","OGG- of WAV-bestand (minder dan 1 MB).","OGG または WAV ファイル（1 MB未満）。"],
  "err.2001": ["Impossible de joindre le broker MQTT","Cannot reach the MQTT broker","MQTT-Broker nicht erreichbar","Kan MQTT-broker niet bereiken","MQTTブローカーに接続できません"],
  "err.3001": ["Impossible de se connecter à la sonnette (SSH)","Cannot connect to the doorbell (SSH)","Verbindung zur Türklingel fehlgeschlagen (SSH)","Kan geen verbinding maken met de deurbel (SSH)","ドアベルに接続できません（SSH）"],
  "err.3002": ["Authentification SSH refusée","SSH authentication rejected","SSH-Authentifizierung abgelehnt","SSH-authenticatie geweigerd","SSH認証が拒否されました"],
  "err.3100": ["Commande échouée sur la sonnette","Command failed on the doorbell","Befehl auf der Türklingel fehlgeschlagen","Opdracht op de deurbel mislukt","ドアベルでのコマンドが失敗しました"],
  "err.3101": ["La sonnette ne répond plus (délai dépassé)","The doorbell is not responding (timeout)","Die Türklingel antwortet nicht mehr (Zeitüberschreitung)","De deurbel reageert niet meer (time-out)","ドアベルからの応答がありません（タイムアウト）"],
  "err.3200": ["Échec du transfert de fichier","File transfer failed","Dateiübertragung fehlgeschlagen","Bestandsoverdracht mislukt","ファイル転送に失敗しました"],
  "err.4001": ["Profil introuvable","Profile not found","Profil nicht gefunden","Profiel niet gevonden","プロフィールが見つかりません"],
  "err.4002": ["Profil invalide","Invalid profile","Ungültiges Profil","Ongeldig profiel","無効なプロフィールです"],
  "err.4003": ["Échec du téléchargement depuis la sonnette","Download from doorbell failed","Herunterladen von der Türklingel fehlgeschlagen","Downloaden van de deurbel mislukt","ドアベルからのダウンロードに失敗しました"],
  "err.4004": ["Synchronisation indisponible (méthode héritage)","Sync unavailable (legacy method)","Synchronisierung nicht verfügbar (Erbe-Methode)","Synchronisatie niet beschikbaar (erfgoedmethode)","同期は利用できません（レガシー方式）"],
  "err.4100": ["Échec du chargement du profil","Failed to load the profile","Profil konnte nicht geladen werden","Profiel laden mislukt","プロフィールの読み込みに失敗しました"],
  "err.4103": ["Échec du transfert du fichier","Failed to transfer the file","Dateiübertragung fehlgeschlagen","Bestandsoverdracht mislukt","ファイル転送に失敗しました"],
  "err.4200": ["Échec de l’application du profil","Failed to apply the profile","Profil konnte nicht angewendet werden","Profiel toepassen mislukt","プロフィールの適用に失敗しました"],
  "err.4205": ["Permission refusée en appliquant le profil","Permission denied while applying the profile","Berechtigung beim Anwenden des Profils verweigert","Toegang geweigerd bij toepassen van profiel","プロフィール適用時に権限がありません"],
  "err.4301": ["Stockage de la sonnette plein","Doorbell storage full","Speicher der Türklingel voll","Opslag van de deurbel vol","ドアベルのストレージがいっぱいです"],
  "err.4400": ["Échec de l’effet sonore","Sound effect failed","Soundeffekt fehlgeschlagen","Geluidseffect mislukt","効果音に失敗しました"],
  "err.4401": ["Effet sonore introuvable","Sound effect not found","Soundeffekt nicht gefunden","Geluidseffect niet gevonden","効果音が見つかりません"],
  "err.4404": ["Échec de la lecture du son","Failed to play sound","Ton konnte nicht abgespielt werden","Geluid afspelen mislukt","音の再生に失敗しました"],
  "err.5007": ["Réponse illisible de la sonnette","Unreadable response from the doorbell","Unlesbare Antwort der Türklingel","Onleesbaar antwoord van de deurbel","ドアベルからの応答を読み取れません"],
  "err.unknown": ["Erreur inconnue","Unknown error","Unbekannter Fehler","Onbekende fout","不明なエラー"],
  "toast.audioUnavailable": ["Aperçu audio indisponible","Audio preview unavailable","Audio-Vorschau nicht verfügbar","Audiovoorbeeld niet beschikbaar","音声プレビューを利用できません"],
  "toast.profileSaved": ["Profil enregistré","Profile saved","Profil gespeichert","Profiel opgeslagen","プロフィールを保存しました"],
  "toast.doorbellSynced": ["Carillon synchronisé","Doorbell synced","Türklingel synchronisiert","Deurbel gesynchroniseerd","ドアベルと同期しました"],
  "toast.profileApplied": ["Profil « {name} » appliqué au carillon","Profile “{name}” applied to the doorbell","Profil „{name}“ auf der Türklingel angewendet","Profiel ‘{name}’ toegepast op de deurbel","プロフィール「{name}」をドアベルに適用しました"],
  "toast.imageTooBig": ["Image trop volumineuse (max 1 Mo)","Image too large (max 1 MB)","Bild zu groß (max. 1 MB)","Afbeelding te groot (max. 1 MB)","画像が大きすぎます（最大1 MB）"],
  "toast.imageBadDims": ["Dimensions incompatibles ({w}×{h}). Utilisez « Préparer une image ».","Incompatible dimensions ({w}×{h}). Use “Prepare an image”.","Inkompatible Abmessungen ({w}×{h}). Verwenden Sie „Bild vorbereiten“.","Onverenigbare afmetingen ({w}×{h}). Gebruik ‘Afbeelding voorbereiden’.","サイズが不適合です（{w}×{h}）。「画像を準備」を使用してください。"],
  "toast.imageImported": ["Image importée","Image imported","Bild importiert","Afbeelding geïmporteerd","画像をインポートしました"],
  "toast.imageRemoved": ["Image retirée","Image removed","Bild entfernt","Afbeelding verwijderd","画像を削除しました"],
  "toast.soundRemoved": ["Sonnerie retirée","Ringtone removed","Klingelton entfernt","Beltoon verwijderd","着信音を削除しました"],
  "toast.soundTooBig": ["Son trop volumineux (max 1 Mo)","Sound too large (max 1 MB)","Ton zu groß (max. 1 MB)","Geluid te groot (max. 1 MB)","音声が大きすぎます（最大1 MB）"],
  "toast.soundImported": ["Sonnerie importée","Ringtone imported","Klingelton importiert","Beltoon geïmporteerd","着信音をインポートしました"],
  "toast.imageUnreadable": ["Fichier image illisible","Unreadable image file","Bilddatei unlesbar","Afbeeldingsbestand onleesbaar","画像ファイルを読み込めません"],
  "dialog.new.title": ["Nouveau profil","New profile","Neues Profil","Nieuw profiel","新しいプロフィール"],
  "dialog.profileName": ["Nom du profil","Profile name","Profilname","Profielnaam","プロフィール名"],
  "dialog.profilePlaceholder": ["Ex. Noël, Halloween, Défaut…","E.g. Christmas, Halloween, Default…","Z. B. Weihnachten, Halloween, Standard…","Bijv. Kerst, Halloween, Standaard…","例：クリスマス、ハロウィン、デフォルト…"],
  "dialog.folderHint": ["Les fichiers seront rangés dans un dossier au même nom.","Files will be stored in a folder with the same name.","Die Dateien werden in einem Ordner mit demselben Namen gespeichert.","Bestanden worden opgeslagen in een map met dezelfde naam.","ファイルは同じ名前のフォルダに保存されます。"],
  "toast.nameRequired": ["Indiquez un nom de profil","Enter a profile name","Geben Sie einen Profilnamen ein","Voer een profielnaam in","プロフィール名を入力してください"],
  "toast.profileCreated": ["Profil « {name} » créé","Profile “{name}” created","Profil „{name}“ erstellt","Profiel ‘{name}’ aangemaakt","プロフィール「{name}」を作成しました"],
  "toast.readUnavailable": ["Lecture du carillon indisponible avec la méthode héritage","Reading the doorbell is unavailable with the legacy method","Lesen der Türklingel ist mit der Erbe-Methode nicht verfügbar","Deurbel lezen is niet beschikbaar met de erfgoedmethode","レガシー方式ではドアベルの読み込みは利用できません"],
  "dialog.read.title": ["Lire les infos du carillon","Read doorbell settings","Doorbell-Einstellungen lesen","Deurbelgegevens lezen","ドアベル設定を読み込む"],
  "dialog.read.note": ["L’image et la sonnerie actuellement configurées sur le carillon seront récupérées dans un <strong>nouveau profil</strong>.","The image and ringtone currently configured on the doorbell will be retrieved into a <strong>new profile</strong>.","Das aktuell auf der Türklingel konfigurierte Bild und der Klingelton werden in ein <strong>neues Profil</strong> übernommen.","De afbeelding en beltoon die nu op de deurbel zijn ingesteld, worden opgehaald in een <strong>nieuw profiel</strong>.","ドアベルに現在設定されている画像と着信音を<strong>新しいプロフィール</strong>に取得します。"],
  "dialog.newProfileName": ["Nom du nouveau profil","New profile name","Name des neuen Profils","Naam van het nieuwe profiel","新しいプロフィール名"],
  "dialog.read.placeholder": ["Ex. Copie du carillon","E.g. Doorbell copy","Z. B. Kopie der Türklingel","Bijv. Kopie deurbel","例：ドアベルのコピー"],
  "dialog.read.button": ["Lire depuis le carillon","Read from doorbell","Von der Türklingel lesen","Lezen van de deurbel","ドアベルから読み込む"],
  "actions.reading": ["Lecture…","Reading…","Lesen…","Lezen…","読み込み中…"],
  "toast.profileFromDoorbell": ["Profil « {name} » créé depuis le carillon","Profile “{name}” created from the doorbell","Profil „{name}“ von der Türklingel erstellt","Profiel ‘{name}’ aangemaakt vanaf de deurbel","ドアベルからプロフィール「{name}」を作成しました"],
  "dialog.rename.title": ["Renommer le profil","Rename profile","Profil umbenennen","Profiel hernoemen","プロフィール名を変更"],
  "dialog.rename.label": ["Nouveau nom","New name","Neuer Name","Nieuwe naam","新しい名前"],
  "dialog.rename.hint": ["Le dossier du profil et son nom dans l’interface seront renommés.","The profile folder and its name in the interface will be renamed.","Der Profilordner und sein Name in der Oberfläche werden umbenannt.","De profielmap en de naam in de interface worden hernoemd.","プロフィールフォルダと画面での名前が変更されます。"],
  "actions.renaming": ["Renommage…","Renaming…","Umbenennen…","Hernoemen…","名前を変更中…"],
  "toast.profileRenamed": ["Profil renommé en « {name} »","Profile renamed to “{name}”","Profil in „{name}“ umbenannt","Profiel hernoemd naar ‘{name}’","プロフィール名を「{name}」に変更しました"],
  "dialog.pkg.title": ["Importer / exporter un profil","Import / export profile","Profil importieren / exportieren","Profiel importeren / exporteren","プロフィールのインポート/エクスポート"],
  "dialog.pkg.exportTitle": ["Exporter le profil actuel","Export current profile","Aktuelles Profil exportieren","Huidig profiel exporteren","現在のプロフィールをエクスポート"],
  "dialog.pkg.exportDescWith": ["Crée un fichier <code>.carillon</code> avec l’image, la sonnerie et les réglages du profil « <strong>{name}</strong> ».","Creates a <code>.carillon</code> file with the image, ringtone and settings of profile “<strong>{name}</strong>”.","Erstellt eine <code>.carillon</code>-Datei mit Bild, Klingelton und Einstellungen des Profils „<strong>{name}</strong>“.","Maakt een <code>.carillon</code>-bestand met de afbeelding, beltoon en instellingen van profiel ‘<strong>{name}</strong>’.","画像・着信音・設定を含む<code>.carillon</code>ファイルを作成します（プロフィール「<strong>{name}</strong>」）。"],
  "dialog.pkg.exportDescNo": ["Crée un fichier <code>.carillon</code> avec l’image, la sonnerie et les réglages.","Creates a <code>.carillon</code> file with the image, ringtone and settings.","Erstellt eine <code>.carillon</code>-Datei mit Bild, Klingelton und Einstellungen.","Maakt een <code>.carillon</code>-bestand met de afbeelding, beltoon en instellingen.","画像・着信音・設定を含む<code>.carillon</code>ファイルを作成します。"],
  "dialog.pkg.download": ["Télécharger le fichier .carillon","Download .carillon file","Datei .carillon herunterladen",".carillon-bestand downloaden",".carillonファイルをダウンロード"],
  "actions.exporting": ["Export…","Exporting…","Exportieren…","Exporteren…","エクスポート中…"],
  "toast.profileExported": ["Profil exporté","Profile exported","Profil exportiert","Profiel geëxporteerd","プロフィールをエクスポートしました"],
  "dialog.pkg.importTitle": ["Importer un profil","Import a profile","Profil importieren","Profiel importeren","プロフィールをインポート"],
  "dialog.pkg.fileLabel": ["Fichier <code>.carillon</code>","<code>.carillon</code> file","<code>.carillon</code>-Datei","<code>.carillon</code>-bestand","<code>.carillon</code> ファイル"],
  "dialog.pkg.pick": ["Choisir un fichier","Choose a file","Datei wählen","Bestand kiezen","ファイルを選択"],
  "dialog.pkg.noFile": ["Aucun fichier sélectionné","No file selected","Keine Datei ausgewählt","Geen bestand geselecteerd","ファイルが選択されていません"],
  "dialog.pkg.fileInfo": ["{name} — {count} {unit}","{name} — {count} {unit}","{name} — {count} {unit}","{name} — {count} {unit}","{name} — {count} {unit}"],
  "dialog.pkg.importButton": ["Importer le profil","Import profile","Profil importieren","Profiel importeren","プロフィールをインポート"],
  "actions.importing": ["Import…","Importing…","Importieren…","Importeren…","インポート中…"],
  "toast.profileInvalidFile": ["Fichier de profil invalide","Invalid profile file","Ungültige Profildatei","Ongeldig profielbestand","無効なプロフィールファイルです"],
  "toast.profileImported": ["Profil « {name} » importé","Profile “{name}” imported","Profil „{name}“ importiert","Profiel ‘{name}’ geïmporteerd","プロフィール「{name}」をインポートしました"],
  "dialog.del.title": ["Supprimer « {name} »","Delete “{name}”","„{name}“ löschen","‘{name}’ verwijderen","「{name}」を削除"],
  "dialog.del.note": ["Le profil et ses fichiers (image, sonnerie) seront supprimés définitivement. Le carillon n’est pas modifié.","The profile and its files (image, ringtone) will be permanently deleted. The doorbell is not modified.","Das Profil und seine Dateien (Bild, Klingelton) werden endgültig gelöscht. Die Türklingel wird nicht verändert.","Het profiel en de bestanden (afbeelding, beltoon) worden definitief verwijderd. De deurbel wordt niet gewijzigd.","プロフィールとそのファイル（画像・着信音）は完全に削除されます。ドアベルは変更されません。"],
  "toast.lastProfile": ["Impossible de supprimer le dernier profil","Cannot delete the last profile","Das letzte Profil kann nicht gelöscht werden","Het laatste profiel kan niet worden verwijderd","最後のプロフィールは削除できません"],
  "toast.profileDeleted": ["Profil supprimé","Profile deleted","Profil gelöscht","Profiel verwijderd","プロフィールを削除しました"],
  "dialog.settings.title": ["Réglages","Settings","Einstellungen","Instellingen","設定"],
  "settings.mqtt": ["Broker MQTT","MQTT broker","MQTT-Broker","MQTT-broker","MQTTブローカー"],
  "settings.host": ["Hôte","Host","Host","Host","ホスト"],
  "settings.port": ["Port","Port","Port","Port","ポート"],
  "settings.username": ["Utilisateur","Username","Benutzername","Gebruikersnaam","ユーザー名"],
  "settings.password": ["Mot de passe","Password","Passwort","Wachtwoord","パスワード"],
  "settings.doorbell": ["Sonnette","Doorbell","Türklingel","Deurbel","ドアベル"],
  "settings.address": ["Adresse du carillon","Doorbell address","Adresse der Türklingel","Deurbeladres","ドアベルのアドレス"],
  "settings.sshPort": ["Port SSH","SSH port","SSH-Port","SSH-poort","SSHポート"],
  "settings.sshUser": ["Utilisateur SSH","SSH username","SSH-Benutzername","SSH-gebruikersnaam","SSHユーザー名"],
  "settings.recovery": ["Code de récupération","Recovery code","Wiederherstellungscode","Herstelcode","リカバリーコード"],
  "settings.recoveryPlaceholder": ["Laisser vide pour conserver","Leave empty to keep","Leer lassen, um beizubehalten","Leeg laten om te behouden","空欄のままにすると保持"],
  "settings.recoveryHint": ["UniFi Protect › Settings › System","UniFi Protect › Settings › System","UniFi Protect › Settings › System","UniFi Protect › Settings › System","UniFi Protect › Settings › System"],
  "settings.applyMethod": ["Méthode d’application","Apply method","Anwendungsmethode","Toepassingsmethode","適用方法"],
  "settings.ipc": ["IPC (rapide, recommandé)","IPC (fast, recommended)","IPC (schnell, empfohlen)","IPC (snel, aanbevolen)","IPC（高速・推奨）"],
  "settings.legacy": ["Héritage (lent)","Legacy (slow)","Erbe (langsam)","Erfgoed (traag)","レガシー（低速）"],
  "settings.note": ["Les modifications sont enregistrées dans la configuration mais ne s’appliquent qu’après <strong>redémarrage du conteneur</strong>. Les variables d’environnement définies dans Docker restent prioritaires.","Changes are saved to the configuration but only take effect after a <strong>container restart</strong>. Docker environment variables still take precedence.","Änderungen werden in der Konfiguration gespeichert, wirken aber erst nach einem <strong>Container-Neustart</strong>. In Docker gesetzte Umgebungsvariablen bleiben vorrangig.","Wijzigingen worden in de configuratie opgeslagen maar worden pas actief na een <strong>containerherstart</strong>. Omgevingsvariabelen ingesteld in Docker blijven voorrang hebben.","変更は設定に保存されますが、<strong>コンテナの再起動後</strong>に有効になります。Dockerの環境変数が優先されます。"],
  "toast.settingsSaved": ["Réglages enregistrés — redémarrez le conteneur pour les appliquer","Settings saved — restart the container to apply them","Einstellungen gespeichert — Container neu starten, um sie anzuwenden","Instellingen opgeslagen — herstart de container om ze toe te passen","設定を保存しました。適用するにはコンテナを再起動してください"],
  "dialog.tool.title": ["Préparer une image","Prepare an image","Bild vorbereiten","Afbeelding voorbereiden","画像を準備"],
  "tool.c.single": ["PNG · 1 seule image","PNG · single image","PNG · einzelnes Bild","PNG · enkele afbeelding","PNG・単一画像"],
  "tool.c.frame": ["240 × 240 px / frame","240 × 240 px / frame","240 × 240 px / Frame","240 × 240 px / frame","240 × 240 px / フレーム"],
  "tool.c.size": ["≤ 1 Mo (1 048 576 o)","≤ 1 MB (1,048,576 bytes)","≤ 1 MB (1.048.576 Bytes)","≤ 1 MB (1.048.576 bytes)","≤ 1 MB（1,048,576 バイト）"],
  "tool.c.frames": ["≤ {n} frames","≤ {n} frames","≤ {n} Bilder","≤ {n} frames","最大 {n} フレーム"],
  "tool.sourceLabel": ["Image ou vidéo source","Source image or video","Quellbild oder -video","Bronafbeelding of -video","元の画像または動画"],
  "tool.pick": ["Choisir une image ou une vidéo","Choose an image or video","Bild oder Video wählen","Afbeelding of video kiezen","画像または動画を選択"],
  "tool.sourceHint": ["PNG, JPG, WebP, GIF (image fixe) ou MP4/WebM (extraction des frames). Plusieurs images = une frame par image.","PNG, JPG, WebP, GIF (still image) or MP4/WebM (frame extraction). Multiple images = one frame per image.","PNG, JPG, WebP, GIF (Standbild) oder MP4/WebM (Frame-Extraktion). Mehrere Bilder = ein Frame pro Bild.","PNG, JPG, WebP, GIF (stilstaand) of MP4/WebM (frameextractie). Meerdere afbeeldingen = één frame per afbeelding.","PNG・JPG・WebP・GIF（静止画）または MP4/WebM（フレーム抽出）。複数画像＝1画像につき1フレーム。"],
  "tool.fitLabel": ["Cadrage 240 × 240","Framing 240 × 240","Zuschnitt 240 × 240","Kadrering 240 × 240","240 × 240 の配置"],
  "tool.fitContain": ["Adapter (image entière, marges)","Fit (whole image, margins)","Einpassen (ganzes Bild, Ränder)","Passend maken (hele afbeelding, marges)","フィット（画像全体・余白あり）"],
  "tool.fitCover": ["Remplir (recadre les bords)","Fill (crop edges)","Füllen (Ränder abschneiden)","Vullen (randen bijsnijden)","塗りつぶし（端を切り抜き）"],
  "tool.split": ["Découper l’image en bande horizontale (plusieurs frames côte à côte)","Split the image into a horizontal strip (multiple frames side by side)","Bild in einen horizontalen Streifen teilen (mehrere Frames nebeneinander)","Afbeelding splitsen in horizontale strook (meerdere frames naast elkaar)","画像を横一列の帯に分割（複数フレームを並べる）"],
  "tool.framesLabel": ["Nombre de frames","Number of frames","Anzahl der Frames","Aantal frames","フレーム数"],
  "tool.framesExtract": ["Nombre de frames à extraire","Number of frames to extract","Anzahl der zu extrahierenden Frames","Aantal te extraheren frames","抽出するフレーム数"],
  "tool.bg": ["Couleur des marges","Margin color","Randfarbe","Margekleur","余白の色"],
  "tool.duration": ["Durée d’affichage totale","Total display time","Gesamte Anzeigedauer","Totale weergaveduur","合計表示時間"],
  "tool.zoom": ["Zoom","Zoom","Zoom","Zoom","ズーム"],
  "tool.resetView": ["Recentrer","Center","Zentrieren","Centreren","中央に戻す"],
  "tool.framesHintGif": ["Extrait N images réparties dans l’animation GIF (max 60).","Extracts N frames evenly from the GIF animation (max 60).","Extrahiert N Frames gleichmäßig aus der GIF-Animation (max. 60).","Extraheert N frames gelijkmatig uit de GIF-animatie (max. 60).","GIFアニメーションからNフレームを均等に抽出します（最大60）。"],
  "tool.summaryPlaceholder": ["Choisissez une image ou une vidéo pour voir l’aperçu","Choose an image or video to see the preview","Wählen Sie ein Bild oder Video für die Vorschau","Kies een afbeelding of video voor het voorbeeld","画像または動画を選択するとプレビューが表示されます"],
  "tool.note": ["L’outil adapte automatiquement l’image au carillon : redimensionnement en 240 × 240 px par frame, recadrage/marges et réduction automatique du nombre de frames pour rester sous 1 Mo. Le résultat est envoyé dans le profil « {name} ».","The tool automatically adapts the image to the doorbell: resizing to 240 × 240 px per frame, cropping/margins and automatic frame reduction to stay under 1 MB. The result is sent to profile “{name}”.","Das Werkzeug passt das Bild automatisch an die Türklingel an: Skalierung auf 240 × 240 px pro Frame, Zuschnitt/Ränder und automatische Frame-Reduktion unter 1 MB. Das Ergebnis wird in das Profil „{name}“ gesendet.","De tool past de afbeelding automatisch aan de deurbel aan: schalen naar 240 × 240 px per frame, uitsnijden/marges en automatische framereductie onder 1 MB. Het resultaat wordt naar profiel ‘{name}’ gestuurd.","このツールは画像をドアベルに自動適合します：1フレーム240 × 240 pxにリサイズ、切り抜き/余白、1 MB以下になるようフレーム数を自動削減。結果はプロフィール「{name}」に送信されます。"],
  "tool.use": ["Utiliser cette image","Use this image","Dieses Bild verwenden","Deze afbeelding gebruiken","この画像を使用"],
  "tool.videoError": ["Impossible de lire cette vidéo","Cannot read this video","Dieses Video kann nicht gelesen werden","Kan deze video niet lezen","この動画を読み込めません"],
  "tool.videoUnreadable": ["Vidéo illisible","Unreadable video","Video unlesbar","Video onleesbaar","動画を読み込めません"],
  "tool.loading": ["Chargement…","Loading…","Laden…","Laden…","読み込み中…"],
  "tool.fileInfoVideo": ["{name} — {w}×{h} px · {dur} s","{name} — {w}×{h} px · {dur} s","{name} — {w}×{h} px · {dur} s","{name} — {w}×{h} px · {dur} s","{name} — {w}×{h} px · {dur} 秒"],
  "tool.fileInfoImage": ["{name} — {w}×{h} px","{name} — {w}×{h} px","{name} — {w}×{h} px","{name} — {w}×{h} px","{name} — {w}×{h} px"],
  "tool.framesHintVideo": ["Extrait N images réparties sur la vidéo (suggéré : {n} pour {fps} i/s ; réduit ensuite si > 1 Mo).","Extracts N frames evenly across the video (suggested: {n} at {fps} fps; reduced afterwards if > 1 MB).","Extrahiert N Frames gleichmäßig aus dem Video (empfohlen: {n} bei {fps} Bildern/s; danach reduziert, falls > 1 MB).","Extraheert N frames gelijkmatig over de video (voorgesteld: {n} bij {fps} fps; daarna verminderd als > 1 MB).","動画全体から N フレームを均等に抽出します（推奨：{fps} fps で {n} フレーム、1 MB超なら後で削減）。"],
  "tool.videoOnly": ["Choisissez une seule vidéo ou plusieurs images","Choose a single video or multiple images","Wählen Sie ein einzelnes Video oder mehrere Bilder","Kies één video of meerdere afbeeldingen","動画は1本、または複数画像を選択してください"],
  "tool.choosePrompt": ["Choisissez une image ou une vidéo","Choose an image or video","Wählen Sie ein Bild oder Video","Kies een afbeelding of video","画像または動画を選択してください"],
  "tool.imageError": ["Impossible de lire une des images","Cannot read one of the images","Eines der Bilder kann nicht gelesen werden","Kan een van de afbeeldingen niet lezen","画像の読み込みに失敗しました"],
  "tool.imageUnreadable": ["Image illisible","Unreadable image","Bild unlesbar","Afbeelding onleesbaar","画像を読み込めません"],
  "tool.maxImages": ["Maximum {n} images retenues","Maximum {n} images kept","Maximal {n} Bilder ausgewählt","Maximaal {n} afbeeldingen behouden","最大 {n} 画像まで保持されます"],
  "tool.hintMulti": ["Une frame par image sélectionnée.","One frame per selected image.","Ein Frame pro ausgewähltem Bild.","Eén frame per geselecteerde afbeelding.","選択した画像ごとに1フレーム。"],
  "tool.hintSplit": ["L’image est découpée en {n} bande(s) horizontale(s).","The image is split into {n} horizontal strip(s).","Das Bild wird in {n} horizontale Streifen geteilt.","De afbeelding wordt in {n} horizontale strook(en) gesplitst.","画像は {n} 本の横帯に分割されます。"],
  "tool.hintStill": ["Image fixe : une seule frame (cochez « Découper » si c’est une planche).","Still image: one frame only (tick “Split” if it is a sprite sheet).","Standbild: nur ein Frame („Teilen“ aktivieren, falls es ein Sprite-Sheet ist).","Stilstaand beeld: slechts één frame (vink ‘Splitsen’ aan bij een sprite-sheet).","静止画：1フレームのみ（スプライトシートの場合は「分割」をチェック）。"],
  "tool.extracting": ["Extraction des frames…","Extracting frames…","Frames werden extrahiert…","Frames extraheren…","フレームを抽出中…"],
  "tool.extractingShort": ["Extraction…","Extracting…","Extrahieren…","Extraheren…","抽出中…"],
  "tool.analyzing": ["Analyse de la taille et adaptation à la limite 1 Mo…","Analyzing size and adapting to the 1 MB limit…","Größe wird analysiert und an das 1-MB-Limit angepasst…","Grootte analyseren en aanpassen aan de 1 MB-limiet…","サイズを分析し1 MB制限に適合中…"],
  "tool.analyzingShort": ["Analyse…","Analyzing…","Analyse…","Analyseren…","分析中…"],
  "tool.ready": ["Prêt…","Ready…","Bereit…","Gereed…","準備完了…"],
  "tool.error": ["Erreur","Error","Fehler","Fout","エラー"],
  "tool.tooBigShort": ["Hors limite 1 Mo","Over 1 MB limit","Über dem 1-MB-Limit","Boven 1 MB-limiet","1 MB制限超過"],
  "tool.tooBigSummary": ["Image trop lourde même avec 1 frame","Image too heavy even with 1 frame","Bild auch mit nur einem Frame zu groß","Afbeelding te zwaar zelfs met 1 frame","1フレームでも画像が大きすぎます"],
  "tool.autoAdjusted": ["Auto-ajusté : {n} {frames} sur {total} · {ko} Ko / 1024 Ko","Auto-adjusted: {n} {frames} of {total} · {ko} KB / 1024 KB","Automatisch angepasst: {n} {frames} von {total} · {ko} KB / 1024 KB","Automatisch aangepast: {n} {frames} van {total} · {ko} KB / 1024 KB","自動調整：{total} 中 {n} {frames} · {ko} KB / 1024 KB"],
  "tool.conform": ["Conforme UniFi · {ko} Ko / 1024 Ko","UniFi compliant · {ko} KB / 1024 KB","UniFi-konform · {ko} KB / 1024 KB","UniFi-conform · {ko} KB / 1024 KB","UniFi適合 · {ko} KB / 1024 KB"],
  "tool.summaryInfo": ["{n} {frames} · {dur} s · {fps} {perSec}","{n} {frames} · {dur} s · {fps} {perSec}","{n} {frames} · {dur} s · {fps} {perSec}","{n} {frames} · {dur} s · {fps} {perSec}","{n} {frames} · {dur} 秒 · {fps} {perSec}"],
  "tool.perSec": ["images/s","images/s","Bilder/s","afb./s","画像/秒"],
  "tool.perSecond": ["images/seconde","images/second","Bilder/Sekunde","afbeeldingen/seconde","画像/秒"],
  "tool.pngError": ["Génération du PNG impossible","Could not generate PNG","PNG konnte nicht erzeugt werden","Kan PNG niet genereren","PNGを生成できません"],
  "tool.preparing": ["Préparation…","Preparing…","Vorbereitung…","Voorbereiden…","準備中…"],
  "tool.readyToast": ["Image prête ({n} {frames}, {ko} Ko) — pensez à synchroniser","Image ready ({n} {frames}, {ko} KB) — remember to sync","Bild bereit ({n} {frames}, {ko} KB) — bitte synchronisieren","Afbeelding gereed ({n} {frames}, {ko} KB) — vergeet niet te synchroniseren","画像の準備完了（{n} {frames}、{ko} KB）— 同期を忘れずに"],
  "tool.tooHeavy": ["Image trop lourde (limite 1 Mo)","Image too heavy (1 MB limit)","Bild zu groß (1-MB-Limit)","Afbeelding te zwaar (1 MB-limiet)","画像が大きすぎます（1 MB制限）"],
  "web.err.configObject": ["La configuration doit être un objet JSON","Configuration must be a JSON object","Die Konfiguration muss ein JSON-Objekt sein","Configuratie moet een JSON-object zijn","設定はJSONオブジェクトである必要があります"],
  "web.err.configMqtt": ["Section « mqtt » manquante ou invalide","Missing or invalid “mqtt” section","Abschnitt „mqtt“ fehlt oder ist ungültig","Sectie ‘mqtt’ ontbreekt of is ongeldig","「mqtt」セクションがありません、または無効です"],
  "web.err.configMqttHost": ["« mqtt.host » doit être une chaîne","“mqtt.host” must be a string","„mqtt.host“ muss ein Text sein","‘mqtt.host’ moet een tekst zijn","「mqtt.host」は文字列である必要があります"],
  "web.err.configSsh": ["Section « ssh » manquante ou invalide","Missing or invalid “ssh” section","Abschnitt „ssh“ fehlt oder ist ungültig","Sectie ‘ssh’ ontbreekt of is ongeldig","「ssh」セクションがありません、または無効です"],
  "web.err.configSshHost": ["« ssh.host » doit être une chaîne","“ssh.host” must be a string","„ssh.host“ muss ein Text sein","‘ssh.host’ moet een tekst zijn","「ssh.host」は文字列である必要があります"],
  "web.err.configUnifi": ["« unifi » doit être un objet","“unifi” must be an object","„unifi“ muss ein Objekt sein","‘unifi’ moet een object zijn","「unifi」はオブジェクトである必要があります"],
  "web.err.configMethodString": ["« unifi.apply_method » doit être une chaîne","“unifi.apply_method” must be a string","„unifi.apply_method“ muss ein Text sein","‘unifi.apply_method’ moet een tekst zijn","「unifi.apply_method」は文字列である必要があります"],
  "web.err.configMethodInvalid": ["Méthode d’application invalide","Invalid apply method","Ungültige Anwendungsmethode","Ongeldige toepassingsmethode","無効な適用方法です"],
  "web.err.secretName": ["Nom de variable de secret invalide","Invalid secret variable name","Ungültiger Name der Geheimnisvariable","Ongeldige naam voor geheime variabele","シークレット変数名が無効です"],
  "web.err.secretsWrite": ["Impossible d’écrire secrets.env","Could not write secrets.env","secrets.env konnte nicht geschrieben werden","Kan secrets.env niet schrijven","secrets.envを書き込めません"],
  "web.err.writeImpossible": ["Écriture impossible","Write failed","Schreiben fehlgeschlagen","Schrijven mislukt","書き込みに失敗しました"],
  "web.err.configSavedSecretFailed": ["Configuration enregistrée mais le secret n’a pas pu être écrit","Configuration saved but the secret could not be written","Konfiguration gespeichert, aber das Geheimnis konnte nicht geschrieben werden","Configuratie opgeslagen maar het geheim kon niet worden geschreven","設定は保存されましたがシークレットを書き込めませんでした"],
  "web.err.invalidFolder": ["Nom de dossier invalide","Invalid folder name","Ungültiger Ordnername","Ongeldige mapnaam","無効なフォルダ名です"],
  "web.err.reservedName": ["Ce nom est réservé","This name is reserved","Dieser Name ist reserviert","Deze naam is gereserveerd","この名前は予約されています"],
  "web.err.nameRequired": ["Le nom du profil est requis","Profile name is required","Profilname ist erforderlich","Profielnaam is verplicht","プロフィール名が必要です"],
  "web.err.nameChars": ["Le nom doit contenir au moins une lettre ou un chiffre","Name must contain at least one letter or digit","Der Name muss mindestens einen Buchstaben oder eine Ziffer enthalten","De naam moet minstens één letter of cijfer bevatten","名前は英数字を1文字以上含む必要があります"],
  "web.err.profileExists": ["Un profil avec ce nom existe déjà","A profile with this name already exists","Ein Profil mit diesem Namen existiert bereits","Er bestaat al een profiel met deze naam","この名前のプロフィールは既に存在します"],
  "web.err.createFolder": ["Création du dossier impossible","Could not create the folder","Ordner konnte nicht erstellt werden","Kan map niet aanmaken","フォルダを作成できません"],
  "web.err.invalidProfileName": ["Nom de profil invalide","Invalid profile name","Ungültiger Profilname","Ongeldige profielnaam","無効なプロフィール名です"],
  "web.err.profileNotFound": ["Profil introuvable","Profile not found","Profil nicht gefunden","Profiel niet gevonden","プロフィールが見つかりません"],
  "web.err.deleteFailed": ["Suppression impossible","Delete failed","Löschen fehlgeschlagen","Verwijderen mislukt","削除に失敗しました"],
  "web.err.renameFailed": ["Renommage impossible","Rename failed","Umbenennen fehlgeschlagen","Hernoemen mislukt","名前の変更に失敗しました"],
  "web.err.profileJsonInvalid": ["profile.json illisible","profile.json unreadable","profile.json unlesbar","profile.json onleesbaar","profile.jsonを読み込めません"],
  "web.err.pkgFormat": ["Format de paquet invalide","Invalid package format","Ungültiges Paketformat","Ongeldig pakketformaat","無効なパッケージ形式です"],
  "web.err.pkgVersion": ["Version de paquet non supportée","Unsupported package version","Nicht unterstützte Paketversion","Niet-ondersteunde pakketversie","サポートされていないパッケージバージョンです"],
  "web.err.pkgProfileMissing": ["profile.json manquant dans le paquet","profile.json missing from package","profile.json fehlt im Paket","profile.json ontbreekt in het pakket","パッケージにprofile.jsonがありません"],
  "web.err.pkgAssetsMissing": ["Liste des fichiers manquante","Missing file list","Dateiliste fehlt","Bestandslijst ontbreekt","ファイル一覧がありません"],
  "web.err.pkgFileInvalid": ["Fichier de paquet invalide","Invalid package file","Ungültige Paketdatei","Ongeldig pakketbestand","無効なパッケージファイルです"],
  "web.err.pkgFileName": ["Nom de fichier manquant","Missing file name","Dateiname fehlt","Bestandsnaam ontbreekt","ファイル名がありません"],
  "web.err.pkgFileTypeMissing": ["Type de fichier manquant","Missing file type","Dateityp fehlt","Bestandstype ontbreekt","ファイルタイプがありません"],
  "web.err.pkgFileDataMissing": ["Données de fichier manquantes","Missing file data","Dateidaten fehlen","Bestandsgegevens ontbreken","ファイルデータがありません"],
  "web.err.pkgFileTypeInvalid": ["Type de fichier invalide","Invalid file type","Ungültiger Dateityp","Ongeldig bestandstype","無効なファイルタイプです"],
  "web.err.pkgFileError": ["Fichier du paquet invalide ou illisible","Invalid or unreadable package file","Ungültige oder unlesbare Paketdatei","Ongeldig of onleesbaar pakketbestand","パッケージファイルが無効または読み込めません"],
  "web.err.pkgImageName": ["Nom d’image invalide","Invalid image name","Ungültiger Bildname","Ongeldige afbeeldingsnaam","無効な画像名です"],
  "web.err.pkgImageMissing": ["Image manquante dans le paquet","Image missing from package","Bild fehlt im Paket","Afbeelding ontbreekt in het pakket","パッケージに画像がありません"],
  "web.err.pkgSoundName": ["Nom de sonnerie invalide","Invalid ringtone name","Ungültiger Klingeltonname","Ongeldige beltoonnaam","無効な着信音名です"],
  "web.err.pkgSoundMissing": ["Sonnerie manquante dans le paquet","Ringtone missing from package","Klingelton fehlt im Paket","Beltoon ontbreekt in het pakket","パッケージに着信音がありません"],
  "web.err.createProfileFailed": ["Création du profil impossible","Could not create the profile","Profil konnte nicht erstellt werden","Kan profiel niet aanmaken","プロフィールを作成できません"],
  "web.err.profileWriteFailed": ["Écriture du profil impossible","Could not write the profile","Profil konnte nicht geschrieben werden","Kan profiel niet schrijven","プロフィールを書き込めません"],
  "web.err.uploadMalformed": ["Upload mal formé","Malformed upload","Fehlerhafter Upload","Ongeldige upload","不正なアップロードです"],
  "web.err.fileTooLarge": ["Fichier trop volumineux","File too large","Datei zu groß","Bestand te groot","ファイルが大きすぎます"],
  "web.err.fileMissing": ["Fichier manquant","Missing file","Datei fehlt","Bestand ontbreekt","ファイルがありません"],
  "web.err.kindInvalid": ["Type de fichier invalide","Invalid file kind","Ungültige Dateiart","Ongeldig bestandstype","無効なファイル種別です"],
  "web.err.reservedFilename": ["Ce nom de fichier est réservé","This file name is reserved","Dieser Dateiname ist reserviert","Deze bestandsnaam is gereserveerd","このファイル名は予約されています"],
  "web.err.fileWriteFailed": ["Écriture du fichier impossible","Could not write the file","Datei konnte nicht geschrieben werden","Kan bestand niet schrijven","ファイルを書き込めません"],
  "web.err.fileMoveFailed": ["Déplacement du fichier impossible","Could not move the file","Datei konnte nicht verschoben werden","Kan bestand niet verplaatsen","ファイルを移動できません"],
  "web.err.profileUpdateFailed": ["Mise à jour du profil impossible","Could not update the profile","Profil konnte nicht aktualisiert werden","Kan profiel niet bijwerken","プロフィールを更新できません"],
  "web.err.fileNotFound": ["Fichier introuvable","File not found","Datei nicht gefunden","Bestand niet gevonden","ファイルが見つかりません"],
  "web.err.noImage": ["Aucune image configurée","No image configured","Kein Bild konfiguriert","Geen afbeelding ingesteld","画像が設定されていません"],
  "web.err.noSound": ["Aucune sonnerie configurée","No ringtone configured","Kein Klingelton konfiguriert","Geen beltoon ingesteld","着信音が設定されていません"],
  "web.err.taskInterrupted": ["Tâche interrompue","Task interrupted","Aufgabe unterbrochen","Taak onderbroken","タスクが中断されました"],
  "web.err.actionFailed": ["Action en échec","Action failed","Aktion fehlgeschlagen","Actie mislukt","操作に失敗しました"],
  "gif.button": ["Banque GIF","GIF library","GIF-Bibliothek","GIF-bibliotheek","GIFライブラリ"],
  "gif.placeholder": ["Rechercher un GIF (ex. Noël, chat…)","Search GIFs (e.g. Christmas, cat…)","GIF suchen (z. B. Weihnachten, Katze…)","Zoek GIFs (bijv. Kerst, kat…)","GIFを検索（例：クリスマス、猫…）"],
  "gif.search": ["Rechercher","Search","Suchen","Zoeken","検索"],
  "gif.trending": ["Tendances","Trending","Trends","Trending","人気"],
  "gif.attribution": ["Powered by GIPHY","Powered by GIPHY","Powered by GIPHY","Powered by GIPHY","Powered by GIPHY"],
  "gif.noKey": ["Clé API Giphy non configurée (⚙ Réglages)","Giphy API key not configured (⚙ Settings)","Giphy-API-Schlüssel nicht konfiguriert (⚙ Einstellungen)","Giphy API-sleutel niet ingesteld (⚙ Instellingen)","Giphy APIキーが未設定です（⚙ 設定）"],
  "gif.loading": ["Recherche…","Searching…","Suche…","Zoeken…","検索中…"],
  "gif.noResults": ["Aucun GIF trouvé","No GIF found","Kein GIF gefunden","Geen GIF gevonden","GIFが見つかりません"],
  "gif.downloading": ["Téléchargement du GIF…","Downloading GIF…","GIF wird heruntergeladen…","GIF downloaden…","GIFをダウンロード中…"],
  "gif.error": ["Erreur lors de la recherche GIF","GIF search failed","GIF-Suche fehlgeschlagen","GIF-zoeken mislukt","GIF検索に失敗しました"],
  "settings.giphyKey": ["Clé API Giphy","Giphy API key","Giphy-API-Schlüssel","Giphy API-sleutel","Giphy APIキー"],
  "settings.giphyHint": ["Requis pour la banque GIF (developers.giphy.com)","Required for the GIF library (developers.giphy.com)","Erforderlich für die GIF-Bibliothek (developers.giphy.com)","Vereist voor de GIF-bibliotheek (developers.giphy.com)","GIFライブラリに必要（developers.giphy.com）"],
  "web.err.giphyNoKey": ["Clé API Giphy non configurée","Giphy API key not configured","Giphy-API-Schlüssel nicht konfiguriert","Giphy API-sleutel niet ingesteld","Giphy APIキーが未設定です"],
  "web.err.giphyApi": ["Erreur de communication avec Giphy","Giphy communication error","Kommunikationsfehler mit Giphy","Communicatiefout met Giphy","Giphyとの通信エラー"],
  "web.err.giphyId": ["Identifiant GIF invalide","Invalid GIF id","Ungültige GIF-ID","Ongeldige GIF-id","無効なGIF IDです"],
  "web.err.giphyMedia": ["GIF Giphy invalide ou trop volumineux","Invalid or too large Giphy GIF","Ungültiges oder zu großes Giphy-GIF","Ongeldige of te grote Giphy GIF","Giphy GIFが無効または大きすぎます"],
  "soundbank.button": ["Banque de sons","Sound library","Sound-Bibliothek","Geluidbibliotheek","サウンドライブラリ"],
  "soundbank.placeholder": ["Rechercher un son (ex. cloche, carillon…)","Search sounds (e.g. bell, chime…)","Son suchen (z. B. Glocke, Glockenspiel…)","Geluid zoeken (bijv. bel, klokkenspel…)","サウンドを検索（例：ベル、チャイム…）"],
  "soundbank.search": ["Rechercher","Search","Suchen","Zoeken","検索"],
  "soundbank.cc0": ["CC0 uniquement","CC0 only","Nur CC0","Alleen CC0","CC0のみ"],
  "soundbank.attribution": ["Sons fournis par Freesound","Sounds provided by Freesound","Sounds von Freesound","Geluiden van Freesound","Freesoundのサウンド"],
  "soundbank.noKey": ["Clé API Freesound non configurée (⚙ Réglages)","Freesound API key not configured (⚙ Settings)","Freesound-API-Schlüssel nicht konfiguriert (⚙ Einstellungen)","Freesound API-sleutel niet ingesteld (⚙ Instellingen)","Freesound APIキーが未設定です（⚙ 設定）"],
  "soundbank.emptyQuery": ["Saisissez une recherche","Enter a search query","Geben Sie einen Suchbegriff ein","Voer een zoekterm in","検索語を入力してください"],
  "soundbank.loading": ["Recherche…","Searching…","Suche…","Zoeken…","検索中…"],
  "soundbank.noResults": ["Aucun son trouvé","No sound found","Kein Sound gefunden","Geen geluid gevonden","サウンドが見つかりません"],
  "soundbank.downloading": ["Téléchargement du son…","Downloading sound…","Sound wird heruntergeladen…","Geluid downloaden…","サウンドをダウンロード中…"],
  "soundbank.use": ["Utiliser","Use","Verwenden","Gebruiken","使用"],
  "soundbank.preview": ["Écouter","Listen","Anhören","Beluisteren","試聴"],
  "soundbank.stop": ["Arrêter","Stop","Stopp","Stoppen","停止"],
  "soundbank.error": ["Erreur lors de la recherche de sons","Sound search failed","Sound-Suche fehlgeschlagen","Geluid zoeken mislukt","サウンド検索に失敗しました"],
  "soundbank.meta": ["{user} · {dur} s · {license}","{user} · {dur} s · {license}","{user} · {dur} s · {license}","{user} · {dur} s · {license}","{user} · {dur} 秒 · {license}"],
  "settings.freesoundKey": ["Clé API Freesound","Freesound API key","Freesound-API-Schlüssel","Freesound API-sleutel","Freesound APIキー"],
  "settings.freesoundClientId": ["Client ID Freesound","Freesound client ID","Freesound-Client-ID","Freesound client-ID","FreesoundクライアントID"],
  "settings.freesoundHint": ["Requis pour la banque de sons (freesound.org/apiv2/apply)","Required for the sound library (freesound.org/apiv2/apply)","Erforderlich für die Sound-Bibliothek (freesound.org/apiv2/apply)","Vereist voor de geluidbibliotheek (freesound.org/apiv2/apply)","サウンドライブラリに必要（freesound.org/apiv2/apply）"],
  "web.err.freesoundNoKey": ["Clé API Freesound non configurée","Freesound API key not configured","Freesound-API-Schlüssel nicht konfiguriert","Freesound API-sleutel niet ingesteld","Freesound APIキーが未設定です"],
  "web.err.freesoundApi": ["Erreur de communication avec Freesound","Freesound communication error","Kommunikationsfehler mit Freesound","Communicatiefout met Freesound","Freesoundとの通信エラー"],
  "web.err.freesoundId": ["Identifiant son invalide","Invalid sound id","Ungültige Sound-ID","Ongeldige geluid-id","無効なサウンドIDです"],
  "web.err.freesoundMedia": ["Son Freesound invalide ou trop volumineux","Invalid or too large Freesound sound","Ungültiger oder zu großer Freesound-Sound","Ongeldig of te groot Freesound-geluid","Freesoundのサウンドが無効または大きすぎます"],
  "err.http": ["Erreur HTTP","HTTP error","HTTP-Fehler","HTTP-fout","HTTPエラー"],
  "sound.prepare": ["Préparer un son","Prepare a sound","Ton vorbereiten","Geluid voorbereiden","音声を準備"],
  "tool.s.title": ["Préparer un son","Prepare a sound","Ton vorbereiten","Geluid voorbereiden","音声を準備"],
  "tool.s.c1": ["WAV · mono · 16 bits","WAV · mono · 16-bit","WAV · Mono · 16 Bit","WAV · mono · 16-bit","WAV・モノラル・16ビット"],
  "tool.s.size": ["≤ 1 Mo","≤ 1 MB","≤ 1 MB","≤ 1 MB","≤ 1 MB"],
  "tool.s.c3": ["Normalisation auto","Auto-normalization","Automatische Normalisierung","Automatische normalisatie","自動正規化"],
  "tool.s.fileLabel": ["Fichier audio","Audio file","Audiodatei","Audiobestand","音声ファイル"],
  "tool.s.pick": ["Choisir un fichier audio (MP3, OGG, WAV…)","Choose an audio file (MP3, OGG, WAV…)","Audiodatei wählen (MP3, OGG, WAV…)","Audiobestand kiezen (MP3, OGG, WAV…)","音声ファイルを選択（MP3、OGG、WAV…）"],
  "tool.s.hint": ["MP3, WAV, OGG, M4A/AAC, FLAC : converti automatiquement en WAV mono 16 bits, fréquence et durée ajustées pour tenir sous 1 Mo.","MP3, WAV, OGG, M4A/AAC, FLAC: automatically converted to mono 16-bit WAV, sample rate/duration adjusted to stay under 1 MB.","MP3, WAV, OGG, M4A/AAC, FLAC: automatisch in Mono-16-Bit-WAV umgewandelt, Abtastrate/Dauer für < 1 MB angepasst.","MP3, WAV, OGG, M4A/AAC, FLAC: automatisch omgezet naar mono 16-bit WAV, samplefrequentie/duur aangepast voor < 1 MB.","MP3、WAV、OGG、M4A/AAC、FLACを自動的にモノラル16ビットWAVへ変換し、1 MB以下になるようサンプルレート/長さを調整します。"],
  "tool.s.normalize": ["Normaliser le volume (pic à 95 %)","Normalize volume (peak at 95%)","Lautstärke normalisieren (Spitze 95 %)","Volume normaliseren (piek 95%)","音量を正規化（ピーク95%）"],
  "tool.s.processing": ["Traitement…","Processing…","Verarbeitung…","Verwerken…","処理中…"],
  "tool.s.ready": ["Choisissez un fichier audio pour préparer le son","Choose an audio file to prepare the sound","Wählen Sie eine Audiodatei","Kies een audiobestand om het geluid voor te bereiden","音声ファイルを選択してください"],
  "tool.s.decodeError": ["Impossible de décoder ce fichier audio","Cannot decode this audio file","Diese Audiodatei kann nicht dekodiert werden","Kan dit audiobestand niet decoderen","この音声ファイルをデコードできません"],
  "tool.s.info": ["{name} — {dur} s · {ch} canal(aux) · {rate} Hz","{name} — {dur} s · {ch} ch · {rate} Hz","{name} — {dur} s · {ch} Kan. · {rate} Hz","{name} — {dur} s · {ch} kanaal · {rate} Hz","{name} — {dur} 秒 · {ch} ch · {rate} Hz"],
  "tool.s.summary": ["{dur} s · {rate} Hz mono · {ko} Ko","{dur} s · {rate} Hz mono · {ko} KB","{dur} s · {rate} Hz mono · {ko} KB","{dur} s · {rate} Hz mono · {ko} KB","{dur} 秒 · {rate} Hz モノラル · {ko} KB"],
  "tool.s.auto": ["Auto-ajusté : {rate} Hz{trim} · {ko} Ko / 1024 Ko","Auto-adjusted: {rate} Hz{trim} · {ko} KB / 1024 KB","Automatisch angepasst: {rate} Hz{trim} · {ko} KB / 1024 KB","Automatisch aangepast: {rate} Hz{trim} · {ko} KB / 1024 KB","自動調整：{rate} Hz{trim} · {ko} KB / 1024 KB"],
  "tool.s.conform": ["Conforme UniFi · {rate} Hz{norm} · {ko} Ko / 1024 Ko","UniFi compliant · {rate} Hz{norm} · {ko} KB / 1024 KB","UniFi-konform · {rate} Hz{norm} · {ko} KB / 1024 KB","UniFi-conform · {rate} Hz{norm} · {ko} KB / 1024 KB","UniFi適合 · {rate} Hz{norm} · {ko} KB / 1024 KB"],
  "tool.s.trimmed": [" (tronqué à {dur} s)"," (trimmed to {dur} s)"," (auf {dur} s gekürzt)"," (ingekort tot {dur} s)","（{dur} 秒にトリム）"],
  "tool.s.normalized": [" · normalisé"," · normalized"," · normalisiert"," · genormaliseerd","・正規化済み"],
  "tool.s.use": ["Utiliser ce son","Use this sound","Diesen Ton verwenden","Dit geluid gebruiken","この音声を使用"],
  "tool.s.readyToast": ["Son prêt ({dur} s, {ko} Ko) — pensez à synchroniser","Sound ready ({dur} s, {ko} KB) — remember to sync","Ton bereit ({dur} s, {ko} KB) — bitte synchronisieren","Geluid gereed ({dur} s, {ko} KB) — vergeet niet te synchroniseren","音声の準備完了（{dur} 秒、{ko} KB）— 同期を忘れずに"],
  "tool.s.error": ["Traitement audio impossible","Audio processing failed","Audio-Verarbeitung fehlgeschlagen","Audioverwerking mislukt","音声処理に失敗しました"],
  "boot.connectionFailed": ["Connexion impossible","Connection failed","Verbindung fehlgeschlagen","Verbinding mislukt","接続できません"]
};

let lang = (()=>{
  try{
    const saved = localStorage.getItem('doorbell.lang');
    if(saved && SUPPORTED_LANGS.includes(saved)) return saved;
  }catch(e){}
  const nav = (navigator.language || 'fr').slice(0,2).toLowerCase();
  return SUPPORTED_LANGS.includes(nav) ? nav : 'fr';
})();

function t(key, vars){
  const row = TR[key];
  let s = row ? (row[LANG_INDEX[lang]] ?? row[0]) : key;
  if(vars){
    s = s.replace(/\{(\w+)\}/g, (m,k)=> (vars[k]!==undefined && vars[k]!==null) ? String(vars[k]) : m);
  }
  return s;
}

function applyLanguage(){
  document.documentElement.lang = lang;
  document.title = t('app.title');
  const sel = $('#lang-select');
  if(sel) sel.value = lang;
  const el = (id)=>document.getElementById(id);
  if(el('app-name')) el('app-name').textContent = t('app.title');
  if(el('app-subtitle')) el('app-subtitle').textContent = t('app.subtitle');
  if(sel) sel.title = t('lang.label');
  if(el('profile-select')) el('profile-select').setAttribute('aria-label', t('header.profileAria'));
  const setTitle = (id,key)=>{ const b=el(id); if(b){ b.title=t(key); b.setAttribute('aria-label', t(key)); } };
  setTitle('btn-new','btn.new');
  setTitle('btn-import','btn.readDoorbell');
  setTitle('btn-rename','btn.rename');
  setTitle('btn-package','btn.package');
  setTitle('btn-del','btn.delete');
  setTitle('btn-settings','btn.settings');
  const gh = document.querySelector('.foot a'); if(gh){ gh.title=t('footer.github'); gh.setAttribute('aria-label', t('footer.github')); }
  const saveLabel = el('save-label'); if(saveLabel) saveLabel.textContent = t('actions.save');
  const syncLabel = el('sync-label'); if(syncLabel) syncLabel.textContent = t('actions.sync');
  if(state) render();
}

/* ---------- helpers ---------- */
const $ = (s)=>document.querySelector(s);
const esc = (s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const enc = encodeURIComponent;

const ICONS = {
  image:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.5-3.5L6 21"/></svg>',
  music:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>',
  play:'<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M8 5v14l11-7z"/></svg>',
  stop:'<svg viewBox="0 0 24 24" fill="currentColor" stroke="none"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
  download:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/></svg>',
  package:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
  edit:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>',
  upload:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/></svg>',
  wand:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 4 5 5"/><path d="M3 21 17 7l4 4L7 25"/><path d="M9 4v2"/><path d="M4 9h2"/><path d="M18 17v2"/><path d="M17 4h2"/></svg>',
  plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 5v14"/><path d="M5 12h14"/></svg>',
  trash:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  alert:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 9v4"/><path d="M12 17h.01"/><path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/></svg>',
  info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>',
  bell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
};
function icon(name){return ICONS[name]||'';}

/* ---------- state ---------- */
let state = null;
let selectedName = null;
let pending = null;       // editable metadata for selected profile
let actionBusy = false;   // serializes profile switch/sync actions
let dirty = false;
const sync = { supported:false, loading:false, error:null, byName:{}, running:false };
const revs = {};
const LOAD_TS = Date.now();

function currentProfile(){
  if(!state || !selectedName) return null;
  return state.profiles.find(p=>p.name===selectedName) || null;
}
function bumpRev(name){ revs[name]=(revs[name]||0)+1; }
function imgUrl(name){ return `/api/profiles/${enc(name)}/image?v=${LOAD_TS}-${revs[name]||0}`; }
function sndUrl(name){ return `/api/profiles/${enc(name)}/sound?v=${LOAD_TS}-${revs[name]||0}`; }

/* ---------- API ---------- */
async function api(path, opts={}){
  const r = await fetch(path, opts);
  let data = null;
  try{ data = await r.json(); }catch(e){}
  if(!r.ok){
    const err = new Error(data?.error || (t('err.http')+' '+r.status));
    err.code = data?.code;
    err.key = data?.key;
    throw err;
  }
  return data;
}
function humanErr(e){
  if(e && e.key && TR[e.key]) return t(e.key);
  if(e && e.code && TR['err.'+e.code]) return t('err.'+e.code);
  return (e && e.message) ? e.message : t('err.unknown');
}

/* ---------- toasts & modal ---------- */
function toast(msg, type='info', opts={}){
  const wrap = $('#toasts');
  const el = document.createElement('div');
  el.className = 'toast '+type;
  const ic = document.createElement('span');
  ic.innerHTML = icon(type==='success'?'check':type==='error'?'alert':'info');
  const text = document.createElement('span');
  text.className = 'toast-msg';
  text.textContent = msg;
  el.append(ic, text);
  const hasAction = !!(opts.actionLabel && typeof opts.onAction === 'function');
  if(hasAction){
    const action = document.createElement('button');
    action.type = 'button';
    action.className = 'toast-action';
    action.textContent = opts.actionLabel;
    action.onclick = ()=>{ el.remove(); opts.onAction(); };
    el.appendChild(action);
  }
  wrap.appendChild(el);
  const duration = opts.duration || (hasAction ? 7000 : 3800);
  setTimeout(()=>{el.classList.add('out'); setTimeout(()=>el.remove(),320);}, duration);
}
function openModal(html, wide=false){
  const box = $('#modal-box');
  box.className = 'modal'+(wide?' wide':'');
  box.innerHTML = html;
  $('#modal').classList.add('open');
  document.body.style.overflow = 'hidden';
  $('#modal').onclick = (e)=>{ if(e.target.id==='modal') closeModal(); };
  box.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeModal);
}
function closeModal(){
  $('#modal').classList.remove('open');
  $('#modal-box').innerHTML='';
  document.body.style.overflow='';
  toolGen++;
  if(toolPreviewTimer){ clearInterval(toolPreviewTimer); toolPreviewTimer=null; }
  toolImages.forEach(i=>{ if(i.url) URL.revokeObjectURL(i.url); });
  toolImages = [];
  if(toolVideo){
    try{ toolVideo.el.pause(); }catch(e){}
    if(toolVideo.url) URL.revokeObjectURL(toolVideo.url);
    toolVideo = null;
  }
  if(toolGif){ try{ toolGif.decoder.close(); }catch(e){} toolGif = null; }
  if(toolAnalyzeTimer){ clearTimeout(toolAnalyzeTimer); toolAnalyzeTimer = null; }
  toolAnalyzeToken++;
  toolAnalyzing = false;
  toolFrames = [];
  toolOut = {frames:[], blob:null, size:0, trimmed:0, sourceCount:0};
  soundToolGen++;
  if(soundToolUrl){ URL.revokeObjectURL(soundToolUrl); soundToolUrl = null; }
  if(soundBankAudio){ try{ soundBankAudio.pause(); }catch(e){} soundBankAudio = null; }
  soundToolBuffer = null;
  soundToolOut = null;
}

/* ---------- profile selection / pending ---------- */
function initPending(p){
  const dur = p.welcome.durationMs > 0 ? p.welcome.durationMs : 3000;
  const globalVol = (state && Number.isFinite(state.ringVolume)) ? state.ringVolume : p.ringButton.volume;
  pending = {
    durationMs: dur / 1000,
    count: Math.max(1, p.welcome.count || 1),
    loop: !!p.welcome.loop,
    welcomeEnabled: !!(p.welcome.enabled && p.hasImage),
    volume: Number.isFinite(globalVol) ? globalVol : 100,
    repeatTimes: p.ringButton.repeatTimes || 1,
    ringEnabled: !!(p.ringButton.enabled && p.hasSound),
  };
}
function selectProfile(name, opts={}){
  if(selectedName !== name) stopAudio();
  selectedName = name;
  dirty = !!opts.dirty;
  const p = currentProfile();
  if(p) initPending(p);
  try{ localStorage.setItem('doorbell.profile', name || ''); }catch(e){}
  render();
  if(!opts.skipSync) refreshSync();
}
function replaceProfile(p){
  const i = state.profiles.findIndex(x=>x.name===p.name);
  if(i>=0) state.profiles[i]=p; else state.profiles.push(p);
  state.profiles.sort((a,b)=>a.name.localeCompare(b.name));
}

/* ---------- status badge ---------- */
function statusInfo(){
  const p = currentProfile();
  if(!p) return {txt:t('status.noProfile'), key:'noProfile', cls:'dim'};
  if(state.app.applyMethod !== 'ipc') return {txt:t('status.unavailable'), key:'unavailable', cls:'dim'};
  if(dirty) return {txt:t('status.notSynced'), key:'notSynced', cls:'warn'};
  if(sync.loading) return {txt:t('status.checking'), key:'checking', cls:'dim'};
  if(sync.error) return {txt:t('status.unavailable'), key:'unavailable', cls:'dim'};
  const s = sync.byName[selectedName];
  if(s==='identical') return {txt:t('status.synced'), key:'synced', cls:'ok'};
  if(s==='different') return {txt:t('status.notSynced'), key:'notSynced', cls:'warn'};
  return {txt:t('status.unknown'), key:'unknown', cls:'dim'};
}
function updateBadge(){
  const info = statusInfo();
  const badge = $('#status-badge');
  badge.className = 'badge '+info.cls;
  $('#status-text').textContent = info.txt;
  let note = '';
  if(state && state.app.applyMethod !== 'ipc') note = t('status.legacyNote');
  else if(info.key==='synced') note = t('status.syncedNote');
  else if(info.key==='notSynced') note = dirty ? t('status.notSyncedDirty') : t('status.notSyncedDifferent');
  $('#status-note').textContent = note;
}
async function refreshSync(opts={}){
  if(!state || state.app.applyMethod !== 'ipc'){ updateBadge(); return; }
  if(sync.running) return;
  sync.running = true;
  sync.error = null;
  if(!opts.silent){ sync.loading = true; updateBadge(); }
  try{
    const s = await api('/api/sync/status');
    sync.supported = !!s.supported;
    sync.byName = {};
    (s.profiles||[]).forEach(p=>{ sync.byName[p.name] = p.status; });
  }catch(e){
    sync.error = e;
  }
  sync.running = false;
  sync.loading = false;
  updateBadge();
}

/* ---------- rendering ---------- */
function render(){
  const p = currentProfile();
  const sel = $('#profile-select');
  sel.innerHTML = state.profiles.map(x=>`<option value="${esc(x.name)}"${x.name===selectedName?' selected':''}>${esc(x.name)}</option>`).join('');
  sel.disabled = !state.profiles.length;
  $('#btn-new').disabled = false;
  $('#btn-settings').disabled = false;
  $('#btn-package').disabled = false;
  $('#btn-del').disabled = !p;
  $('#btn-rename').disabled = !p;
  const ipcMode = state.app.applyMethod === 'ipc';
  $('#btn-import').disabled = !ipcMode;
  $('#btn-import').title = ipcMode ? t('btn.readDoorbell') : t('status.legacyUnavailable');
  $('#btn-import').setAttribute('aria-label', $('#btn-import').title);
  $('#btn-save').disabled = !p;
  $('#btn-sync').disabled = !p;
  updateBadge();

  const cards = $('#cards');
  if(!p){
    cards.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      ${icon('bell')}
      <div style="font-weight:700;color:var(--text)">${esc(t('empty.title'))}</div>
      <div>${esc(t('empty.desc'))}</div>
      <button class="btn btn-primary" id="empty-new">${icon('plus')}${esc(t('empty.new'))}</button>
    </div>`;
    $('#empty-new').onclick = createProfileDialog;
    return;
  }

  /* ---- Image card ---- */
  const imgActive = pending.welcomeEnabled && p.hasImage;
  const count = Math.max(1, pending.count || 1);
  const dur = Math.max(0.1, pending.durationMs || 3);
  let imageBody;
  if(imgActive){
    imageBody = `<div class="sprite-view" style="--sz:200px;--n:${count};--dur:${dur}s">
        <div class="sprite-strip" style="background-image:url('${imgUrl(p.name)}')"></div>
      </div>
      <div class="media-meta">${esc(t('image.meta',{file:p.welcome.file,count:count,unit:t(count>1?'common.images':'common.image'),dur:dur.toFixed(1)}))}</div>`;
  } else {
    imageBody = `<div class="placeholder">${icon('image')}<span>${esc(t('image.none'))}</span></div>`;
  }

  /* ---- Sound card ---- */
  const sndActive = pending.ringEnabled && p.hasSound;

  cards.innerHTML = `
    <section class="card">
      <div class="card-head">
        <div class="ic">${icon('image')}</div>
        <div><h2>${esc(t('image.title'))}</h2><p>${esc(t('image.subtitle'))}</p></div>
      </div>
      <div class="media-box">
        ${imageBody}
        <div class="media-actions">
          <button class="btn btn-sm" id="btn-upload-image">${icon('upload')}${esc(t('image.change'))}</button>
          <button class="btn btn-sm" id="btn-tool-image">${icon('wand')}${esc(t('image.prepare'))}</button>
          ${imgActive?`<button class="btn-link" id="btn-remove-image">${esc(t('common.remove'))}</button>`:''}
        </div>
        <input type="file" id="file-image" accept=".png,image/png" hidden>
      </div>
      <div class="field">
        <div class="slider-head"><label for="slider-duration">${esc(t('image.duration'))}</label><span id="dur-val">${dur.toFixed(1)} s</span></div>
        <input type="range" id="slider-duration" min="0.5" max="10" step="0.1" value="${Math.min(10,Math.max(0.5,dur))}">
        <span class="hint">${esc(t('image.durationHint',{detail: count>1 ? t('image.detailImages',{n:count}) : t('image.detailFps',{fps:(1/dur).toFixed(1)})}))}</span>
      </div>
    </section>

    <section class="card">
      <div class="card-head">
        <div class="ic">${icon('music')}</div>
        <div><h2>${esc(t('sound.title'))}</h2><p>${esc(t('sound.subtitle'))}</p></div>
      </div>
      <div class="media-box">
        ${sndActive
          ? `<div style="color:var(--accent)">${icon('music')}</div><div class="media-meta">${esc(p.ringButton.file)}</div>`
          : `<div class="placeholder">${icon('music')}<span>${esc(t('sound.none'))}</span></div>`}
        <div class="media-actions">
          ${sndActive?`<button class="btn btn-sm" id="btn-play-sound">${icon('play')}${esc(t('sound.listen'))}</button>`:''}
          <button class="btn btn-sm" id="btn-upload-sound">${icon('upload')}${esc(t('sound.change'))}</button>
          <button class="btn btn-sm" id="btn-tool-sound">${icon('wand')}${esc(t('sound.prepare'))}</button>
          ${sndActive?`<button class="btn-link" id="btn-remove-sound">${esc(t('common.remove'))}</button>`:''}
        </div>
        <input type="file" id="file-sound" accept=".ogg,.wav" hidden>
      </div>
      <div class="field">
        <div class="slider-head"><label for="slider-volume">${esc(t('common.volume'))}</label><span id="vol-val">${pending.volume} %</span></div>
        <input type="range" id="slider-volume" min="0" max="100" step="1" value="${pending.volume}">
        <span class="hint">${esc(t('sound.hint'))}</span>
      </div>
    </section>
  `;

  /* ---- bindings ---- */
  const durSlider = $('#slider-duration');
  durSlider.oninput = ()=>{
    pending.durationMs = parseFloat(durSlider.value);
    dirty = true;
    $('#dur-val').textContent = pending.durationMs.toFixed(1)+' s';
    const strip = document.querySelector('.sprite-view');
    if(strip) strip.style.setProperty('--dur', pending.durationMs+'s');
    updateBadge();
  };
  const volSlider = $('#slider-volume');
  volSlider.oninput = ()=>{
    pending.volume = parseInt(volSlider.value,10)||0;
    dirty = true;
    $('#vol-val').textContent = pending.volume+' %';
    updateBadge();
  };

  if(imgActive){
    $('#btn-remove-image').onclick = ()=>removeAsset('image');
  }
  if(sndActive){
    $('#btn-remove-sound').onclick = ()=>removeAsset('sound');
    const playBtn = $('#btn-play-sound');
    playBtn.onclick = ()=>toggleAudio(p.name, playBtn);
  }
  $('#btn-upload-image').onclick = ()=>$('#file-image').click();
  $('#btn-tool-image').onclick = openImageTool;
  $('#btn-upload-sound').onclick = ()=>$('#file-sound').click();
  $('#btn-tool-sound').onclick = openSoundTool;
  $('#file-image').onchange = (e)=>{ const f=e.target.files[0]; e.target.value=''; if(f) uploadImageDirect(f); };
  $('#file-sound').onchange = (e)=>{ const f=e.target.files[0]; e.target.value=''; if(f) uploadSound(f); };
}

/* ---------- audio preview ---------- */
let playingName = null;
function stopAudio(){
  const au = $('#audio-preview');
  au.pause();
  au.removeAttribute('src');
  au.load();
  playingName = null;
  const btn = $('#btn-play-sound');
  if(btn) btn.innerHTML = icon('play')+esc(t('sound.listen'));
}
function toggleAudio(name, btn){
  const au = $('#audio-preview');
  if(playingName===name && !au.paused){
    stopAudio();
    return;
  }
  stopAudio();
  playingName = name;
  au.src = sndUrl(name);
  au.play().then(()=>{ btn.innerHTML = icon('stop')+esc(t('sound.stop')); })
    .catch(()=>{ toast(t('toast.audioUnavailable'),'error'); stopAudio(); });
  au.onended = ()=>{ if(playingName===name) stopAudio(); };
}

/* ---------- persistence actions ---------- */
function setBusy(busy){
  document.querySelectorAll('button, input, select').forEach(el=>{ el.disabled = busy; });
}

function setApplyBusy(busy){
  actionBusy = busy;
  const btn = $('#btn-sync');
  const save = $('#btn-save');
  const sel = $('#profile-select');
  if(busy){
    if(btn){
      btn.dataset.oldHtml = btn.innerHTML;
      btn.innerHTML = '<span class="spin"></span><span>'+esc(t('actions.syncing'))+'</span>';
      btn.disabled = true;
    }
    if(save) save.disabled = true;
    if(sel) sel.disabled = true;
  }else{
    const p = currentProfile();
    if(btn){
      if(btn.dataset.oldHtml){ btn.innerHTML = btn.dataset.oldHtml; delete btn.dataset.oldHtml; }
      btn.disabled = !p;
    }
    if(save) save.disabled = !p;
    if(sel) sel.disabled = !state || !state.profiles.length;
  }
}

async function persistMetadata(){
  const body = {
    welcome: {
      enabled: pending.welcomeEnabled,
      loop: pending.loop,
      count: Math.max(1, Math.round(pending.count)),
      durationMs: Math.max(100, Math.round(pending.durationMs*1000)),
    },
    ringButton: {
      enabled: pending.ringEnabled,
      repeatTimes: pending.repeatTimes || 1,
      volume: Math.max(0, Math.min(100, Math.round(pending.volume))),
    },
  };
  const updated = await api(`/api/profiles/${enc(selectedName)}/metadata`, {
    method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)
  });
  replaceProfile(updated);
  dirty = false;
  return updated;
}

async function onSave(){
  if(!currentProfile()) return;
  const btn = $('#btn-save');
  const old = btn.innerHTML;
  btn.disabled = true; btn.innerHTML = '<span class="spin"></span><span>'+esc(t('actions.saving'))+'</span>';
  try{
    await persistMetadata();
    btn.innerHTML = old;
    render();
    toast(t('toast.profileSaved'),'success');
    refreshSync({silent:true});
  }catch(e){
    toast(humanErr(e),'error');
    btn.disabled = false; btn.innerHTML = old;
  }
}

async function performApply(opts={}){
  if(opts.persist) await persistMetadata();
  await api(`/api/profiles/${enc(selectedName)}/apply`, {method:'POST'});
  state = await api('/api/bootstrap');
  render();
  const undoFrom = opts.undoFrom && opts.undoFrom !== selectedName ? opts.undoFrom : null;
  if(undoFrom){
    toast(t('toast.profileApplied',{name:selectedName}),'success',{
      actionLabel:t('common.undo'), duration:7000,
      onAction:()=>{ switchSelectedProfile(undoFrom,{undo:false}); }
    });
  }else{
    toast(t('toast.doorbellSynced'),'success');
  }
  refreshSync({silent:true});
}

async function runApply(opts={}){
  if(!currentProfile() || actionBusy) return false;
  setApplyBusy(true);
  try{
    await performApply(opts);
    return true;
  }catch(e){
    toast(humanErr(e),'error');
    render();
    refreshSync({silent:true});
    return false;
  }finally{
    setApplyBusy(false);
  }
}

async function switchSelectedProfile(name, opts={}){
  if(!name || !state || actionBusy) return false;
  if(name === selectedName && !opts.force) return false;
  if(!state.profiles.some(p=>p.name===name)) return false;
  const previous = selectedName;
  setApplyBusy(true);
  try{
    // Auto-save local edits of the profile we are leaving, then apply the new one.
    if(dirty && currentProfile()) await persistMetadata();
    selectProfile(name, {skipSync:true});
    if(!currentProfile()) return false;
    await performApply({undoFrom: opts.undo === false ? null : previous});
    return true;
  }catch(e){
    toast(humanErr(e),'error');
    render();
    refreshSync({silent:true});
    return false;
  }finally{
    setApplyBusy(false);
  }
}

async function onSync(){
  await runApply({persist:true});
}

async function removeAsset(kind){
  if(!currentProfile()) return;
  setBusy(true);
  try{
    const body = kind==='image'
      ? { welcome: { enabled: false } }
      : { ringButton: { enabled: false } };
    const updated = await api(`/api/profiles/${enc(selectedName)}/metadata`, {
      method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)
    });
    replaceProfile(updated);
    if(kind==='image') pending.welcomeEnabled = false;
    else { pending.ringEnabled = false; stopAudio(); }
    dirty = true;
    setBusy(false);
    render();
    toast(kind==='image'?t('toast.imageRemoved'):t('toast.soundRemoved'),'success');
  }catch(e){ setBusy(false); toast(humanErr(e),'error'); render(); }
}

async function uploadImageDirect(file){
  if(!currentProfile()) return;
  if(file.size > 1048576){ toast(t('toast.imageTooBig'),'error'); return; }
  // read dimensions to require the 240 x (240*n) sprite format
  let dims;
  try{
    dims = await imageDimensions(file);
  }catch(e){ toast(t('toast.imageUnreadable'),'error'); return; }
  if(dims.height !== 240 || dims.width < 240 || dims.width % 240 !== 0){
    toast(t('toast.imageBadDims',{w:dims.width,h:dims.height}),'error');
    return;
  }
  const frames = dims.width / 240;
  setBusy(true);
  try{
    const fd = new FormData();
    fd.append('kind','image');
    fd.append('file', file, file.name);
    await api(`/api/profiles/${enc(selectedName)}/upload`, {method:'POST', body:fd});
    const body = {
      welcome: {
        enabled: true, loop: true, count: frames,
        durationMs: Math.max(100, Math.round(pending.durationMs*1000)),
      }
    };
    const updated = await api(`/api/profiles/${enc(selectedName)}/metadata`, {
      method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)
    });
    replaceProfile(updated);
    bumpRev(selectedName);
    pending.count = frames; pending.loop = true; pending.welcomeEnabled = true;
    dirty = true;
    setBusy(false);
    render();
    toast(t('toast.imageImported'),'success');
  }catch(e){ setBusy(false); toast(humanErr(e),'error'); render(); }
}

async function uploadSound(file){
  if(!currentProfile()) return;
  if(file.size > 1048576){ toast(t('toast.soundTooBig'),'error'); return; }
  setBusy(true);
  try{
    const fd = new FormData();
    fd.append('kind','sound');
    fd.append('file', file, file.name);
    const updated = await api(`/api/profiles/${enc(selectedName)}/upload`, {method:'POST', body:fd});
    replaceProfile(updated);
    bumpRev(selectedName);
    pending.ringEnabled = true;
    dirty = true;
    setBusy(false);
    render();
    toast(t('toast.soundImported'),'success');
  }catch(e){ setBusy(false); toast(humanErr(e),'error'); render(); }
}

/* ---------- create / delete profile ---------- */
function createProfileDialog(){
  openModal(`
    <div class="modal-head">
      <h3>${esc(t('dialog.new.title'))}</h3>
      <button class="modal-x" data-close>${icon('x')}</button>
    </div>
    <div class="modal-body">
      <div class="field">
        <label for="new-prof-name">${esc(t('dialog.profileName'))}</label>
        <input type="text" id="new-prof-name" placeholder="${esc(t('dialog.profilePlaceholder'))}" maxlength="60">
        <span class="hint">${esc(t('dialog.folderHint'))}</span>
      </div>
    </div>
    <div class="modal-foot">
      <button class="btn" data-close>${esc(t('common.cancel'))}</button>
      <button class="btn btn-primary" id="new-prof-create">${icon('plus')}${esc(t('common.create'))}</button>
    </div>
  `);
  const input = $('#new-prof-name');
  const go = async ()=>{
    const val = input.value.trim();
    if(!val){ toast(t('toast.nameRequired'),'error'); return; }
    const btn = $('#new-prof-create'); btn.disabled = true;
    try{
      const p = await api('/api/profiles', {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({name:val})
      });
      replaceProfile(p);
      closeModal();
      selectProfile(p.name, {dirty:true, skipSync:true});
      toast(t('toast.profileCreated',{name:p.name}),'success');
      refreshSync();
    }catch(e){ toast(humanErr(e),'error'); btn.disabled = false; }
  };
  $('#new-prof-create').onclick = go;
  input.addEventListener('keydown', e=>{ if(e.key==='Enter') go(); });
  setTimeout(()=>input.focus(), 40);
}

function importProfileDialog(){
  if(state.app.applyMethod !== 'ipc'){
    toast(t('toast.readUnavailable'),'error');
    return;
  }
  openModal(`
    <div class="modal-head">
      <h3>${esc(t('dialog.read.title'))}</h3>
      <button class="modal-x" data-close>${icon('x')}</button>
    </div>
    <div class="modal-body">
      <div class="note info">${t('dialog.read.note')}</div>
      <div class="field">
        <label for="imp-prof-name">${esc(t('dialog.newProfileName'))}</label>
        <input type="text" id="imp-prof-name" placeholder="${esc(t('dialog.read.placeholder'))}" maxlength="60">
        <span class="hint">${esc(t('dialog.folderHint'))}</span>
      </div>
    </div>
    <div class="modal-foot">
      <button class="btn" data-close>${esc(t('common.cancel'))}</button>
      <button class="btn btn-primary" id="imp-go">${icon('download')}${esc(t('dialog.read.button'))}</button>
    </div>
  `);
  const input = $('#imp-prof-name');
  const btn = $('#imp-go');
  const btnHtml = btn.innerHTML;
  const go = async ()=>{
    const val = input.value.trim();
    if(!val){ toast(t('toast.nameRequired'),'error'); return; }
    btn.disabled = true;
    btn.innerHTML = '<span class="spin"></span><span>'+esc(t('actions.reading'))+'</span>';
    let created = null;
    try{
      created = await api('/api/profiles', {
        method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({name:val})
      });
      await api(`/api/profiles/${enc(created.name)}/sync`, {method:'POST'});
      state = await api('/api/bootstrap');
      bumpRev(created.name);
      closeModal();
      selectProfile(created.name, {dirty:false, skipSync:true});
      toast(t('toast.profileFromDoorbell',{name:created.name}),'success');
      refreshSync();
    }catch(e){
      if(created){
        try{ await api(`/api/profiles/${enc(created.name)}`, {method:'DELETE'}); }catch(_){}
      }
      toast(humanErr(e),'error');
      btn.disabled = false;
      btn.innerHTML = btnHtml;
    }
  };
  btn.onclick = go;
  input.addEventListener('keydown', e=>{ if(e.key==='Enter') go(); });
  setTimeout(()=>input.focus(), 40);
}

function renameProfileDialog(){
  const p = currentProfile(); if(!p) return;
  openModal(`
    <div class="modal-head">
      <h3>${esc(t('dialog.rename.title'))}</h3>
      <button class="modal-x" data-close>${icon('x')}</button>
    </div>
    <div class="modal-body">
      <div class="field">
        <label for="rename-prof-name">${esc(t('dialog.rename.label'))}</label>
        <input type="text" id="rename-prof-name" value="${esc(p.name)}" maxlength="60">
        <span class="hint">${esc(t('dialog.rename.hint'))}</span>
      </div>
    </div>
    <div class="modal-foot">
      <button class="btn" data-close>${esc(t('common.cancel'))}</button>
      <button class="btn btn-primary" id="rename-go">${icon('edit')}${esc(t('common.rename'))}</button>
    </div>
  `);
  const input = $('#rename-prof-name');
  const btn = $('#rename-go');
  const btnHtml = btn.innerHTML;
  input.select();
  const go = async ()=>{
    const val = input.value.trim();
    if(!val){ toast(t('toast.nameRequired'),'error'); return; }
    btn.disabled = true;
    btn.innerHTML = '<span class="spin"></span><span>'+esc(t('actions.renaming'))+'</span>';
    try{
      const old = p.name;
      const updated = await api(`/api/profiles/${enc(old)}/rename`, {
        method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify({name:val})
      });
      if(updated.name !== old){
        state.profiles = state.profiles.filter(x=>x.name!==old && x.name!==updated.name);
        state.profiles.push(updated);
        state.profiles.sort((a,b)=>a.name.localeCompare(b.name));
        delete sync.byName[old];
        bumpRev(updated.name);
        selectedName = updated.name;
        try{ localStorage.setItem('doorbell.profile', updated.name); }catch(e){}
      }
      closeModal();
      render();
      toast(t('toast.profileRenamed',{name:updated.name}),'success');
      refreshSync();
    }catch(e){
      toast(humanErr(e),'error');
      btn.disabled = false;
      btn.innerHTML = btnHtml;
    }
  };
  btn.onclick = go;
  input.addEventListener('keydown', e=>{ if(e.key==='Enter') go(); });
  setTimeout(()=>input.focus(), 40);
}

function openPackageDialog(){
  const p = currentProfile();
  openModal(`
    <div class="modal-head">
      <h3>${esc(t('dialog.pkg.title'))}</h3>
      <button class="modal-x" data-close>${icon('x')}</button>
    </div>
    <div class="modal-body">
      <div>
        <div class="sec-title">${esc(t('dialog.pkg.exportTitle'))}</div>
        <p style="font-size:.84rem;color:var(--text-dim);margin-bottom:10px">
          ${p ? t('dialog.pkg.exportDescWith',{name:esc(p.name)}) : t('dialog.pkg.exportDescNo')}
        </p>
        <button class="btn" id="pkg-export" ${p?'':'disabled'}>${icon('download')}${esc(t('dialog.pkg.download'))}</button>
      </div>
      <div style="border-top:1px solid var(--line);padding-top:16px">
        <div class="sec-title">${esc(t('dialog.pkg.importTitle'))}</div>
        <div class="field" style="margin-bottom:12px">
          <label>${t('dialog.pkg.fileLabel')}</label>
          <button class="btn" id="pkg-pick">${icon('upload')}${esc(t('dialog.pkg.pick'))}</button>
          <input type="file" id="pkg-file" accept=".carillon,application/json" hidden>
          <span class="hint" id="pkg-file-info">${esc(t('dialog.pkg.noFile'))}</span>
        </div>
        <div class="field" style="margin-bottom:12px">
          <label for="pkg-name">${esc(t('dialog.newProfileName'))}</label>
          <input type="text" id="pkg-name" maxlength="60" placeholder="${esc(t('dialog.profilePlaceholder'))}">
        </div>
        <button class="btn btn-primary" id="pkg-import" disabled>${icon('package')}${esc(t('dialog.pkg.importButton'))}</button>
      </div>
    </div>
    <div class="modal-foot">
      <button class="btn" data-close>${esc(t('common.close'))}</button>
    </div>
  `);

  let pkgData = null;
  const exportBtn = $('#pkg-export');
  if(exportBtn && p){
    exportBtn.onclick = async ()=>{
      const old = exportBtn.innerHTML;
      exportBtn.disabled = true;
      exportBtn.innerHTML = '<span class="spin"></span><span>'+esc(t('actions.exporting'))+'</span>';
      try{
        if(dirty){
          await persistMetadata();
          render();
          refreshSync();
        }
        const r = await fetch(`/api/profiles/${enc(selectedName)}/export`);
        if(!r.ok){
          let data = null; try{ data = await r.json(); }catch(e){}
          const err = new Error(data?.error || (t('err.http')+' '+r.status));
          err.code = data?.code;
          err.key = data?.key;
          throw err;
        }
        const blob = await r.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = selectedName + '.carillon';
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(()=>URL.revokeObjectURL(url), 1500);
        exportBtn.disabled = false;
        exportBtn.innerHTML = old;
        toast(t('toast.profileExported'),'success');
      }catch(e){
        exportBtn.disabled = false;
        exportBtn.innerHTML = old;
        toast(humanErr(e),'error');
      }
    };
  }

  const fileInput = $('#pkg-file');
  const importBtn = $('#pkg-import');
  const importHtml = importBtn.innerHTML;
  $('#pkg-pick').onclick = ()=>fileInput.click();
  fileInput.onchange = async ()=>{
    const f = fileInput.files[0];
    if(!f) return;
    try{
      const obj = JSON.parse(await f.text());
      if(!obj || obj.format !== 'doorbell-mqtt-unifi-profile' || obj.version !== 1){
        throw new Error(t('toast.profileInvalidFile'));
      }
      pkgData = obj;
      const count = (obj.assets || []).length;
      $('#pkg-file-info').textContent = t('dialog.pkg.fileInfo',{name:f.name,count:count,unit:t(count>1?'common.files':'common.file')});
      if(!$('#pkg-name').value.trim()){
        $('#pkg-name').value = obj.name || f.name.replace(/\.[^.]+$/,'');
      }
      importBtn.disabled = false;
    }catch(e){
      pkgData = null;
      importBtn.disabled = true;
      $('#pkg-file-info').textContent = t('toast.profileInvalidFile')+' : '+(e.message || e);
      toast(t('toast.profileInvalidFile'),'error');
    }
  };
  importBtn.onclick = async ()=>{
    if(!pkgData) return;
    const name = $('#pkg-name').value.trim();
    if(!name){ toast(t('toast.nameRequired'),'error'); return; }
    importBtn.disabled = true;
    importBtn.innerHTML = '<span class="spin"></span><span>'+esc(t('actions.importing'))+'</span>';
    try{
      const imported = await api('/api/profiles/import', {
        method:'POST', headers:{'Content-Type':'application/json'},
        body: JSON.stringify({name, package:pkgData})
      });
      state = await api('/api/bootstrap');
      bumpRev(imported.name);
      closeModal();
      selectProfile(imported.name, {dirty:false, skipSync:true});
      toast(t('toast.profileImported',{name:imported.name}),'success');
      refreshSync();
    }catch(e){
      toast(humanErr(e),'error');
      importBtn.disabled = false;
      importBtn.innerHTML = importHtml;
    }
  };
}

function deleteProfileDialog(){
  const p = currentProfile(); if(!p) return;
  if(state.profiles.length <= 1){
    toast(t('toast.lastProfile'),'error');
    return;
  }
  openModal(`
    <div class="modal-head">
      <h3>${esc(t('dialog.del.title',{name:p.name}))}</h3>
      <button class="modal-x" data-close>${icon('x')}</button>
    </div>
    <div class="modal-body">
      <div class="note">${esc(t('dialog.del.note'))}</div>
    </div>
    <div class="modal-foot">
      <button class="btn" data-close>${esc(t('common.cancel'))}</button>
      <button class="btn btn-danger" id="del-confirm">${icon('trash')}${esc(t('common.delete'))}</button>
    </div>
  `);
  $('#del-confirm').onclick = async ()=>{
    const btn = $('#del-confirm'); btn.disabled = true;
    try{
      await api(`/api/profiles/${enc(p.name)}`, {method:'DELETE'});
      stopAudio();
      state.profiles = state.profiles.filter(x=>x.name!==p.name);
      delete sync.byName[p.name];
      closeModal();
      const next = state.profiles[0];
      selectProfile(next ? next.name : null, {skipSync:false});
      toast(t('toast.profileDeleted'),'success');
    }catch(e){ toast(humanErr(e),'error'); btn.disabled = false; }
  };
}

/* ---------- settings modal ---------- */
function openSettings(){
  const cfg = JSON.parse(JSON.stringify(state.config || {}));
  const mqtt = cfg.mqtt || {};
  const ssh = cfg.ssh || {};
  const unifi = cfg.unifi || {};
  openModal(`
    <div class="modal-head">
      <h3>${esc(t('dialog.settings.title'))}</h3>
      <button class="modal-x" data-close>${icon('x')}</button>
    </div>
    <div class="modal-body">
      <div>
        <div class="sec-title">${esc(t('settings.mqtt'))}</div>
        <div class="form-grid">
          <div class="field"><label for="cfg-mqtt-host">${esc(t('settings.host'))}</label><input type="text" id="cfg-mqtt-host" value="${esc(mqtt.host??'')}"></div>
          <div class="field"><label for="cfg-mqtt-port">${esc(t('settings.port'))}</label><input type="number" id="cfg-mqtt-port" min="1" max="65535" value="${esc(mqtt.port??1883)}"></div>
          <div class="field"><label for="cfg-mqtt-user">${esc(t('settings.username'))}</label><input type="text" id="cfg-mqtt-user" value="${esc(mqtt.username??'')}"></div>
          <div class="field"><label for="cfg-mqtt-pass">${esc(t('settings.password'))}</label><input type="password" id="cfg-mqtt-pass" autocomplete="off" placeholder="${esc(t('settings.recoveryPlaceholder'))}"></div>
        </div>
      </div>
      <div>
        <div class="sec-title">${esc(t('settings.doorbell'))}</div>
        <div class="form-grid">
          <div class="field"><label for="cfg-ssh-host">${esc(t('settings.address'))}</label><input type="text" id="cfg-ssh-host" value="${esc(ssh.host??'')}"></div>
          <div class="field"><label for="cfg-ssh-port">${esc(t('settings.sshPort'))}</label><input type="number" id="cfg-ssh-port" min="1" max="65535" value="${esc(ssh.port??22)}"></div>
          <div class="field"><label for="cfg-ssh-user">${esc(t('settings.sshUser'))}</label><input type="text" id="cfg-ssh-user" value="${esc(ssh.username??'ubnt')}"></div>
          <div class="field"><label for="cfg-recovery">${esc(t('settings.recovery'))}</label><input type="password" id="cfg-recovery" autocomplete="off" placeholder="${esc(t('settings.recoveryPlaceholder'))}"><span class="hint">${esc(t('settings.recoveryHint'))}</span></div>
          <div class="field full"><label for="cfg-method">${esc(t('settings.applyMethod'))}</label>
            <select id="cfg-method">
              <option value="ipc"${(unifi.apply_method??'ipc')==='ipc'?' selected':''}>${esc(t('settings.ipc'))}</option>
              <option value="legacy"${(unifi.apply_method??'')==='legacy'?' selected':''}>${esc(t('settings.legacy'))}</option>
            </select>
          </div>
        </div>
      </div>
      <div>
        <div class="sec-title">GIPHY</div>
        <div class="field">
          <label for="cfg-giphy-key">${esc(t('settings.giphyKey'))}</label>
          <input type="password" id="cfg-giphy-key" autocomplete="off" placeholder="${esc(t('settings.recoveryPlaceholder'))}">
          <span class="hint">${esc(t('settings.giphyHint'))}</span>
        </div>
      </div>
      <div>
        <div class="sec-title">FREESOUND</div>
        <div class="form-grid">
          <div class="field"><label for="cfg-freesound-client">${esc(t('settings.freesoundClientId'))}</label><input type="text" id="cfg-freesound-client" autocomplete="off" placeholder="${esc(t('settings.recoveryPlaceholder'))}"></div>
          <div class="field"><label for="cfg-freesound-key">${esc(t('settings.freesoundKey'))}</label><input type="password" id="cfg-freesound-key" autocomplete="off" placeholder="${esc(t('settings.recoveryPlaceholder'))}"><span class="hint">${esc(t('settings.freesoundHint'))}</span></div>
        </div>
      </div>
      <div class="note">${t('settings.note')}</div>
    </div>
    <div class="modal-foot">
      <button class="btn" data-close>${esc(t('common.cancel'))}</button>
      <button class="btn btn-primary" id="cfg-save">${icon('check')}${esc(t('common.save'))}</button>
    </div>
  `);
  $('#cfg-save').onclick = async ()=>{
    const btn = $('#cfg-save'); btn.disabled = true;
    const updated = JSON.parse(JSON.stringify(cfg));
    updated.mqtt = updated.mqtt || {};
    updated.ssh = updated.ssh || {};
    updated.unifi = updated.unifi || {};
    updated.mqtt.host = $('#cfg-mqtt-host').value.trim();
    updated.mqtt.port = parseInt($('#cfg-mqtt-port').value,10) || 1883;
    updated.mqtt.username = $('#cfg-mqtt-user').value;
    const mqttPassword = $('#cfg-mqtt-pass').value;
    delete updated.mqtt.password;
    updated.ssh.host = $('#cfg-ssh-host').value.trim();
    updated.ssh.port = parseInt($('#cfg-ssh-port').value,10) || 22;
    updated.ssh.username = $('#cfg-ssh-user').value.trim() || 'ubnt';
    updated.unifi.apply_method = $('#cfg-method').value;
    const recovery = $('#cfg-recovery').value;
    const giphyKey = $('#cfg-giphy-key').value.trim();
    const freesoundKey = $('#cfg-freesound-key').value.trim();
    const freesoundClient = $('#cfg-freesound-client').value.trim();
    const payload = JSON.parse(JSON.stringify(updated));
    if(mqttPassword) payload.mqtt.password = mqttPassword;
    if(recovery) payload._recovery_code = recovery;
    if(giphyKey) payload._giphy_api_key = giphyKey;
    if(freesoundKey) payload._freesound_api_key = freesoundKey;
    if(freesoundClient) payload._freesound_client_id = freesoundClient;
    try{
      await api('/api/config', {
        method:'PUT', headers:{'Content-Type':'application/json'}, body:JSON.stringify(payload)
      });
      state.config = updated;
      if(giphyKey) state.giphyEnabled = true;
      if(freesoundKey) state.freesoundEnabled = true;
      closeModal();
      toast(t('toast.settingsSaved'),'success');
    }catch(e){ toast(humanErr(e),'error'); btn.disabled = false; }
  };
}

/* ---------- image tool ---------- */
const UNIFI_IMG = {
  FRAME_SIZE: 240,
  MAX_BYTES: 1048576,
  MAX_FRAMES: 60,
  DEFAULT_FPS: 10,
  DEFAULT_MAX_FRAMES: 24,
};

let toolImages = [];      // {img, url, name, width, height}
let toolVideo = null;     // {el, url, name, width, height, duration}
let toolGif = null;       // {decoder, frameCount, width, height, name}
let toolPreviewTimer = null;
let toolFrames = [];      // source frames: {img, sx, sy, sw, sh}
let toolOut = {frames:[], blob:null, size:0, trimmed:0, sourceCount:0};
let toolDur = 3;
let toolFit = 'contain';
let toolBg = '#000000';
let toolZoom = 1;
let toolPanX = 0;
let toolPanY = 0;
let toolCurrent = 0;
let toolGen = 0;
let toolBusy = false;
let toolAnalyzing = false;
let toolAnalyzeToken = 0;
let toolAnalyzeTimer = null;

function imageDimensions(file){
  return new Promise((resolve,reject)=>{
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = ()=>{ const d={width:img.naturalWidth,height:img.naturalHeight}; URL.revokeObjectURL(url); resolve(d); };
    img.onerror = ()=>{ URL.revokeObjectURL(url); reject(new Error('image')); };
    img.src = url;
  });
}
function loadImageFile(file){
  return new Promise((resolve,reject)=>{
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = ()=>{ resolve({img,url,name:file.name,width:img.naturalWidth,height:img.naturalHeight}); };
    img.onerror = ()=>{ URL.revokeObjectURL(url); reject(new Error('image')); };
    img.src = url;
  });
}
function isVideoFile(file){
  return (file.type && file.type.startsWith('video/')) || /\.(mp4|m4v|webm|mov|ogv)$/i.test(file.name);
}
function isGifFile(file){
  return (file.type === 'image/gif') || /\.gif$/i.test(file.name || '');
}
function gifLzwDecode(data, minCodeSize, expected){
  const clear = 1 << minCodeSize;
  const end = clear + 1;
  const prefix = new Int16Array(4096);
  const suffix = new Uint8Array(4096);
  const first = new Uint8Array(4096);
  for(let i=0;i<clear;i++){ prefix[i] = -1; suffix[i] = i; first[i] = i; }
  let codeSize = minCodeSize + 1;
  let next = end + 1;
  let prev = -1;
  let bitPos = 0;
  const totalBits = data.length * 8;
  const out = new Uint8Array(expected);
  let outPos = 0;
  const stack = new Uint8Array(4096);
  const readCode = ()=>{
    let v = 0;
    for(let i=0;i<codeSize;i++){
      const bp = bitPos + i;
      if(bp >= totalBits) return -1;
      if(data[bp >> 3] & (1 << (bp & 7))) v |= (1 << i);
    }
    bitPos += codeSize;
    return v;
  };
  while(true){
    const code = readCode();
    if(code < 0 || code === end) break;
    if(code === clear){
      codeSize = minCodeSize + 1;
      next = end + 1;
      prev = -1;
      continue;
    }
    if(prev === -1){
      if(code >= clear) break;
      if(outPos < expected) out[outPos++] = suffix[code];
      prev = code;
      continue;
    }
    let cur = code;
    let sp = 0;
    let firstChar;
    if(code < clear){
      stack[sp++] = code;
      firstChar = code;
    } else if(code < next){
      firstChar = first[code];
      while(cur >= clear){
        stack[sp++] = suffix[cur];
        cur = prefix[cur];
      }
      stack[sp++] = suffix[cur];
    } else {
      firstChar = first[prev];
      stack[sp++] = firstChar;
      cur = prev;
      while(cur >= clear){
        stack[sp++] = suffix[cur];
        cur = prefix[cur];
      }
      stack[sp++] = suffix[cur];
    }
    while(sp > 0 && outPos < expected) out[outPos++] = stack[--sp];
    if(next < 4096){
      prefix[next] = prev;
      suffix[next] = firstChar;
      first[next] = first[prev];
      next++;
      if(next === (1 << codeSize) && codeSize < 12) codeSize++;
    }
    prev = code;
  }
  return out;
}

function decodeGif(arrayBuffer){
  const bytes = new Uint8Array(arrayBuffer);
  let pos = 0;
  const readStr = (n)=>{ let r=''; for(let i=0;i<n;i++) r += String.fromCharCode(bytes[pos++]); return r; };
  const readU16 = ()=>{ const v = bytes[pos] | (bytes[pos+1] << 8); pos += 2; return v; };
  const head = readStr(6);
  if(head !== 'GIF87a' && head !== 'GIF89a') throw new Error('not a gif');
  const width = readU16();
  const height = readU16();
  const packed = bytes[pos++];
  pos += 2;
  let gct = null;
  if(packed & 0x80){
    const n = 1 << ((packed & 7) + 1);
    gct = bytes.slice(pos, pos + n * 3);
    pos += n * 3;
  }
  let canvas = new Uint8ClampedArray(width * height * 4);
  const frames = [];
  const delays = [];
  let disposal = 0, transparent = -1, delay = 0;
  const readSubBlocks = ()=>{
    const chunks = [];
    while(pos < bytes.length){
      const len = bytes[pos++];
      if(len === 0) break;
      chunks.push(bytes.subarray(pos, pos + len));
      pos += len;
    }
    let total = 0; for(const c of chunks) total += c.length;
    const out = new Uint8Array(total); let off = 0;
    for(const c of chunks){ out.set(c, off); off += c.length; }
    return out;
  };
  while(pos < bytes.length){
    const intro = bytes[pos++];
    if(intro === 0x3B) break;
    if(intro === 0x21){
      const label = bytes[pos++];
      if(label === 0xF9){
        const size = bytes[pos++];
        const gce = bytes.subarray(pos, pos + size);
        pos += size;
        if(bytes[pos] === 0) pos++;
        if(gce.length >= 4){
          const flags = gce[0];
          disposal = (flags >> 2) & 7;
          transparent = (flags & 1) ? gce[3] : -1;
          delay = gce[1] | (gce[2] << 8);
        }
      } else if(label === 0xFF || label === 0x01){
        const size = bytes[pos++]; pos += size;
        readSubBlocks();
      } else {
        readSubBlocks();
      }
      continue;
    }
    if(intro === 0x2C){
      const left = readU16(), top = readU16(), fw = readU16(), fh = readU16();
      const ipacked = bytes[pos++];
      let lct = null;
      if(ipacked & 0x80){
        const n = 1 << ((ipacked & 7) + 1);
        lct = bytes.slice(pos, pos + n * 3);
        pos += n * 3;
      }
      const interlaced = !!(ipacked & 0x40);
      const minCodeSize = bytes[pos++];
      const lzwData = readSubBlocks();
      const table = lct || gct;
      if(!table) throw new Error('gif palette missing');
      const indices = gifLzwDecode(lzwData, minCodeSize, fw * fh);
      const savedBefore = disposal === 3 ? new Uint8ClampedArray(canvas) : null;
      const rowOrder = [];
      if(interlaced){
        for(const [start, step] of [[0,8],[4,8],[2,4],[1,2]]) for(let y=start; y<fh; y+=step) rowOrder.push(y);
      } else {
        for(let y=0; y<fh; y++) rowOrder.push(y);
      }
      for(let row=0; row<fh; row++){
        const y = top + rowOrder[row];
        if(y < 0 || y >= height) continue;
        for(let x=0; x<fw; x++){
          const dx = left + x;
          if(dx < 0 || dx >= width) continue;
          const idx = indices[row * fw + x];
          if(idx === transparent) continue;
          const ti = idx * 3;
          if(ti + 2 >= table.length) continue;
          const di = (y * width + dx) * 4;
          canvas[di] = table[ti];
          canvas[di+1] = table[ti+1];
          canvas[di+2] = table[ti+2];
          canvas[di+3] = 255;
        }
      }
      const snap = document.createElement('canvas');
      snap.width = width; snap.height = height;
      snap.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(canvas), width, height), 0, 0);
      frames.push(snap);
      delays.push(Math.max(20, (delay || 4) * 10));
      if(disposal === 2){
        const x0 = Math.max(0, left), y0 = Math.max(0, top);
        const x1 = Math.min(width, left + fw), y1 = Math.min(height, top + fh);
        for(let y=y0; y<y1; y++) for(let x=x0; x<x1; x++){
          const di = (y * width + x) * 4;
          canvas[di] = 0; canvas[di+1] = 0; canvas[di+2] = 0; canvas[di+3] = 0;
        }
      } else if(disposal === 3 && savedBefore){
        canvas = savedBefore;
      }
      disposal = 0; transparent = -1; delay = 0;
      continue;
    }
    break;
  }
  return { width, height, frames, delays };
}

async function loadGifFile(file, gen){
  try{
    const buf = await file.arrayBuffer();
    const gif = decodeGif(buf);
    if(gen !== toolGen) return true;
    if(gif.frames.length <= 1) return false;
    toolGif = {
      frames: gif.frames,
      frameCount: gif.frames.length,
      width: gif.width,
      height: gif.height,
      name: file.name,
      delays: gif.delays,
    };
    $('#it-file-info').textContent = t('tool.fileInfoImage', {name: file.name, w: gif.width, h: gif.height});
    $('#it-frames-field').style.display = '';
    $('#it-frames-label').textContent = t('tool.framesExtract');
    $('#it-frames-hint').textContent = t('tool.framesHintGif');
    const framesInput = $('#it-frames');
    framesInput.max = UNIFI_IMG.MAX_FRAMES;
    framesInput.disabled = false;
    framesInput.value = Math.min(UNIFI_IMG.MAX_FRAMES, gif.frames.length);
    const totalMs = gif.delays.reduce((a,b)=>a+b,0);
    if(totalMs > 0){
      toolDur = Math.min(10, Math.max(0.5, Math.round(totalMs / 100) / 10));
      const ds = $('#it-dur');
      if(ds) ds.value = Math.min(10, Math.max(0.5, toolDur));
      const dl = $('#it-dur-val');
      if(dl) dl.textContent = toolDur.toFixed(1) + ' s';
    }
    await extractGifFrames(gen, parseInt(framesInput.value, 10) || 1);
    return true;
  }catch(e){
    return false;
  }
}

let toolGifDebounce = null;
function scheduleGifExtract(){
  if(toolGifDebounce) clearTimeout(toolGifDebounce);
  toolGifDebounce = setTimeout(()=>{
    toolGifDebounce = null;
    if(toolGif){
      const n = parseInt($('#it-frames').value, 10) || 1;
      extractGifFrames(toolGen, Math.max(1, Math.min(UNIFI_IMG.MAX_FRAMES, n)));
    }
  }, 200);
}
async function extractGifFrames(gen, n){
  if(!toolGif) return;
  toolBusy = true;
  toolAnalyzing = false;
  toolAnalyzeToken++;
  if(toolAnalyzeTimer){ clearTimeout(toolAnalyzeTimer); toolAnalyzeTimer = null; }
  if(toolPreviewTimer){ clearInterval(toolPreviewTimer); toolPreviewTimer = null; }
  toolFrames = [];
  toolOut = {frames:[], blob:null, size:0, trimmed:0, sourceCount:0};
  const useBtn = $('#it-use'); if(useBtn) useBtn.disabled = true;
  const summary = $('#it-summary'); if(summary) summary.textContent = t('tool.extracting');
  const fpsEl = $('#it-fps'); if(fpsEl) fpsEl.textContent = '';
  setToolStatus('dim', t('tool.extractingShort'));
  const framesInput = $('#it-frames');
  framesInput.value = n;
  const total = toolGif.frameCount;
  const indices = [];
  if(n <= 1 || total <= 1){ indices.push(0); }
  else {
    for(let i=0;i<n;i++){
      const idx = Math.round(i * (total - 1) / (n - 1));
      if(!indices.length || indices[indices.length-1] !== idx) indices.push(idx);
    }
  }
  const frames = [];
  for(const idx of indices){
    if(gen !== toolGen) return;
    const c = toolGif.frames[idx];
    if(!c) continue;
    frames.push({img: c, sx: 0, sy: 0, sw: c.width, sh: c.height});
  }
  if(gen !== toolGen) return;
  toolFrames = frames;
  toolCurrent = 0;
  toolBusy = false;
  scheduleAnalyze();
}

function loadVideoFile(file){
  return new Promise((resolve,reject)=>{
    const url = URL.createObjectURL(file);
    const el = document.createElement('video');
    el.muted = true;
    el.playsInline = true;
    el.preload = 'auto';
    el.src = url;
    let settled = false;
    const fail = ()=>{ if(settled) return; settled=true; URL.revokeObjectURL(url); reject(new Error('video')); };
    el.onerror = fail;
    el.onloadedmetadata = ()=>{
      if(settled) return;
      const start = ()=>{
        settled = true;
        resolve({
          el, url, name: file.name,
          width: el.videoWidth, height: el.videoHeight,
          duration: Number.isFinite(el.duration) && el.duration > 0 ? el.duration : 0,
        });
      };
      if(el.readyState >= 2) start();
      else {
        el.onloadeddata = start;
        setTimeout(start, 1500);
      }
    };
    setTimeout(fail, 8000);
  });
}
function seekVideo(video, t){
  return new Promise((resolve)=>{
    if(Math.abs(video.currentTime - t) < 0.001 && video.readyState >= 2){ resolve(); return; }
    let done = false;
    const finish = ()=>{ if(done) return; done=true; video.removeEventListener('seeked', finish); clearTimeout(timer); resolve(); };
    const timer = setTimeout(finish, 1500);
    video.addEventListener('seeked', finish, {once:true});
    try{ video.currentTime = t; }catch(e){ finish(); }
  });
}
function slugify(s){
  let out='';
  for(const c of s.toLowerCase()){
    if(/[a-z0-9]/.test(c)) out+=c;
    else if(!out.endsWith('_')) out+='_';
  }
  return out.replace(/^_+|_+$/g,'') || 'image';
}

function openImageTool(){
  const p = currentProfile(); if(!p) return;
  toolGen++;
  toolAnalyzeToken++;
  if(toolPreviewTimer){ clearInterval(toolPreviewTimer); toolPreviewTimer=null; }
  if(toolAnalyzeTimer){ clearTimeout(toolAnalyzeTimer); toolAnalyzeTimer=null; }
  toolImages.forEach(i=>{ if(i.url) URL.revokeObjectURL(i.url); });
  if(toolVideo){ try{ toolVideo.el.pause(); }catch(e){} if(toolVideo.url) URL.revokeObjectURL(toolVideo.url); }
  if(toolGif){ try{ toolGif.decoder.close(); }catch(e){} }
  toolImages = [];
  toolVideo = null;
  toolGif = null;
  toolFrames = [];
  toolOut = {frames:[], blob:null, size:0, trimmed:0, sourceCount:0};
  toolBusy = false;
  toolAnalyzing = false;
  toolDur = Math.min(10, Math.max(0.5, pending.durationMs || 3));
  toolFit = 'contain';
  toolBg = '#000000';
  toolZoom = 1;
  toolPanX = 0;
  toolPanY = 0;
  toolCurrent = 0;

  openModal(`
    <div class="modal-head">
      <h3>${esc(t('dialog.tool.title'))}</h3>
      <button class="modal-x" data-close>${icon('x')}</button>
    </div>
    <div class="modal-body">
      <div class="constraints">
        <span class="badge dim">${esc(t('tool.c.single'))}</span>
        <span class="badge dim">${esc(t('tool.c.frame'))}</span>
        <span class="badge dim">${esc(t('tool.c.size'))}</span>
        <span class="badge dim">${esc(t('tool.c.frames',{n:UNIFI_IMG.MAX_FRAMES}))}</span>
      </div>
      <div class="tool-grid">
        <div style="display:flex;flex-direction:column;gap:14px">
          <div class="field">
            <label>${esc(t('tool.sourceLabel'))}</label>
            <button class="btn btn-primary" id="it-pick">${icon('upload')}${esc(t('tool.pick'))}</button>
            <input type="file" id="it-files" accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm,video/quicktime,.mp4,.m4v,.webm,.mov" multiple hidden>
            <button class="btn btn-sm" id="it-gif-toggle" type="button">${icon('image')}${esc(t('gif.button'))}</button>
            <span class="hint" id="it-file-info">${esc(t('tool.sourceHint'))}</span>
          </div>
          <div id="it-gif-panel" style="display:none;border:1px solid var(--line);border-radius:12px;padding:10px;background:rgba(0,0,0,.18)">
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <input type="text" id="it-gif-q" placeholder="${esc(t('gif.placeholder'))}" style="flex:1;min-width:140px;background:#0a1220;border:1px solid var(--line-strong);border-radius:10px;padding:.5rem .6rem;color:var(--text)">
              <button class="btn btn-sm" id="it-gif-search" type="button">${esc(t('gif.search'))}</button>
              <button class="btn btn-sm" id="it-gif-trending" type="button">${esc(t('gif.trending'))}</button>
            </div>
            <div class="hint" id="it-gif-status" style="margin-top:6px"></div>
            <div id="it-gif-grid" class="gif-grid"></div>
            <div class="hint" style="margin-top:6px;opacity:.65">${esc(t('gif.attribution'))}</div>
          </div>
          <div class="field">
            <label for="it-fit">${esc(t('tool.fitLabel'))}</label>
            <select id="it-fit">
              <option value="contain" selected>${esc(t('tool.fitContain'))}</option>
              <option value="cover">${esc(t('tool.fitCover'))}</option>
            </select>
          </div>
          <div class="field" id="it-split-field" style="display:none">
            <label style="display:flex;align-items:center;gap:8px;font-size:.86rem;color:var(--text)">
              <input type="checkbox" id="it-split" style="width:auto">
              ${esc(t('tool.split'))}
            </label>
          </div>
          <div class="field" id="it-frames-field" style="display:none">
            <label for="it-frames" id="it-frames-label">${esc(t('tool.framesLabel'))}</label>
            <input type="number" id="it-frames" min="1" max="${UNIFI_IMG.MAX_FRAMES}" value="1">
            <span class="hint" id="it-frames-hint"></span>
          </div>
          <div class="field" id="it-bg-field">
            <label for="it-bg">${esc(t('tool.bg'))}</label>
            <input type="color" id="it-bg" value="#000000" style="width:70px;height:38px;background:none;border:none">
          </div>
          <div class="field">
            <div class="slider-head"><label for="it-dur">${esc(t('tool.duration'))}</label><span id="it-dur-val">${toolDur.toFixed(1)} s</span></div>
            <input type="range" id="it-dur" min="0.5" max="10" step="0.1" value="${Math.min(10,Math.max(0.5,toolDur))}">
            <span class="hint" id="it-fps"></span>
          </div>
        </div>
        <div class="preview-box">
          <canvas id="it-preview" width="240" height="240"></canvas>
          <div class="zoom-row">
            <label for="it-zoom">${esc(t('tool.zoom'))}</label>
            <input type="range" id="it-zoom" min="1" max="3" step="0.05" value="1">
            <span id="it-zoom-val">1.0×</span>
            <button class="btn-link" id="it-reset-view">${esc(t('tool.resetView'))}</button>
          </div>
          <div class="tool-summary" id="it-summary">${esc(t('tool.summaryPlaceholder'))}</div>
          <div id="it-status" class="badge ok" style="display:none"></div>
        </div>
      </div>
      <div class="note info">${t('tool.note',{name:esc(p.name)})}</div>
    </div>
    <div class="modal-foot">
      <button class="btn" data-close>${esc(t('common.cancel'))}</button>
      <button class="btn btn-primary" id="it-use" disabled>${icon('check')}${esc(t('tool.use'))}</button>
    </div>
  `, true);

  const filesInput = $('#it-files');
  const framesInput = $('#it-frames');
  const splitInput = $('#it-split');
  $('#it-pick').onclick = ()=>filesInput.click();

  const gifPanel = $('#it-gif-panel');
  let gifSeq = 0;
  const setGifStatus = (text, kind)=>{
    const el = $('#it-gif-status'); if(!el) return;
    el.textContent = text || '';
    el.style.color = kind === 'warn' ? 'var(--warn)' : kind === 'ok' ? 'var(--ok)' : 'var(--text-dim)';
  };
  const loadGiphyGif = async (item, btn)=>{
    btn.disabled = true;
    setGifStatus(t('gif.downloading'), 'dim');
    try{
      const r = await fetch('/api/gifs/' + enc(item.id) + '/download');
      if(!r.ok){
        let data = null; try{ data = await r.json(); }catch(e){}
        const err = new Error(data?.error || t('gif.error'));
        err.key = data?.key; err.code = data?.code;
        throw err;
      }
      const blob = await r.blob();
      const file = new File([blob], item.id + '.gif', {type:'image/gif'});
      try{
        const dt = new DataTransfer();
        dt.items.add(file);
        filesInput.files = dt.files;
        filesInput.dispatchEvent(new Event('change'));
      }catch(e){
        throw new Error(t('gif.error'));
      }
      gifPanel.style.display = 'none';
      setGifStatus('', 'dim');
    }catch(e){
      toast(humanErr(e), 'error');
      setGifStatus(humanErr(e), 'warn');
      btn.disabled = false;
    }
  };
  const runGifSearch = async (q)=>{
    if(!state.giphyEnabled){ setGifStatus(t('gif.noKey'), 'warn'); return; }
    const seq = ++gifSeq;
    const grid = $('#it-gif-grid');
    grid.innerHTML = '';
    setGifStatus(t('gif.loading'), 'dim');
    try{
      const res = await api('/api/gifs/search?q=' + enc(q || '') + '&lang=' + enc(lang));
      if(seq !== gifSeq) return;
      const results = res.results || [];
      if(!results.length){ setGifStatus(t('gif.noResults'), 'dim'); return; }
      setGifStatus(String(results.length), 'dim');
      for(const item of results){
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'gif-item'; b.title = item.title || item.id || '';
        const img = document.createElement('img');
        img.loading = 'lazy'; img.alt = item.title || ''; img.src = item.preview;
        b.appendChild(img);
        b.onclick = ()=>loadGiphyGif(item, b);
        grid.appendChild(b);
      }
    }catch(e){
      if(seq !== gifSeq) return;
      toast(humanErr(e), 'error');
      setGifStatus(humanErr(e), 'warn');
    }
  };
  $('#it-gif-toggle').onclick = ()=>{
    const show = gifPanel.style.display === 'none';
    gifPanel.style.display = show ? '' : 'none';
    if(show){
      if(!state.giphyEnabled) setGifStatus(t('gif.noKey'), 'warn');
      else if(!$('#it-gif-grid').children.length) runGifSearch('');
      $('#it-gif-q').focus();
    }
  };
  $('#it-gif-search').onclick = ()=>runGifSearch($('#it-gif-q').value.trim());
  $('#it-gif-trending').onclick = ()=>{ $('#it-gif-q').value = ''; runGifSearch(''); };
  $('#it-gif-q').addEventListener('keydown', (e)=>{ if(e.key === 'Enter'){ e.preventDefault(); runGifSearch($('#it-gif-q').value.trim()); } });

  const zoomInput = $('#it-zoom');
  zoomInput.oninput = ()=>{
    toolZoom = parseFloat(zoomInput.value) || 1;
    $('#it-zoom-val').textContent = toolZoom.toFixed(1) + '×';
    drawToolCurrent();
    if(toolFrames.length) scheduleAnalyze();
  };
  $('#it-reset-view').onclick = ()=>{
    toolZoom = 1; toolPanX = 0; toolPanY = 0;
    zoomInput.value = '1'; $('#it-zoom-val').textContent = '1.0×';
    drawToolCurrent();
    if(toolFrames.length) scheduleAnalyze();
  };
  const pv = $('#it-preview');
  let dragOn = false, dragX = 0, dragY = 0;
  pv.onpointerdown = (e)=>{
    if(!effectiveToolFrames().length) return;
    dragOn = true; dragX = e.clientX; dragY = e.clientY;
    try{ pv.setPointerCapture(e.pointerId); }catch(err){}
    e.preventDefault();
  };
  pv.onpointermove = (e)=>{
    if(!dragOn) return;
    const r = pv.getBoundingClientRect();
    toolPanX = Math.max(-1.5, Math.min(1.5, toolPanX + (e.clientX - dragX) / r.width));
    toolPanY = Math.max(-1.5, Math.min(1.5, toolPanY + (e.clientY - dragY) / r.height));
    dragX = e.clientX; dragY = e.clientY;
    drawToolCurrent();
  };
  const endDrag = (e)=>{
    if(!dragOn) return;
    dragOn = false;
    try{ pv.releasePointerCapture(e.pointerId); }catch(err){}
    if(toolFrames.length) scheduleAnalyze();
  };
  pv.onpointerup = endDrag;
  pv.onpointercancel = endDrag;

  filesInput.onchange = async ()=>{
    const files = [...filesInput.files];
    filesInput.value = '';
    if(!files.length) return;
    const gen = ++toolGen;
    toolAnalyzeToken++;
    if(toolAnalyzeTimer){ clearTimeout(toolAnalyzeTimer); toolAnalyzeTimer=null; }
    if(toolPreviewTimer){ clearInterval(toolPreviewTimer); toolPreviewTimer=null; }
    toolImages.forEach(i=>{ if(i.url) URL.revokeObjectURL(i.url); });
    if(toolVideo){ try{ toolVideo.el.pause(); }catch(e){} if(toolVideo.url) URL.revokeObjectURL(toolVideo.url); }
    if(toolGif){ try{ toolGif.decoder.close(); }catch(e){} }
    toolImages = [];
    toolVideo = null;
    toolGif = null;
    toolFrames = [];
    toolZoom = 1; toolPanX = 0; toolPanY = 0;
    if($('#it-zoom')){ $('#it-zoom').value = '1'; $('#it-zoom-val').textContent = '1.0×'; }
    toolOut = {frames:[], blob:null, size:0, trimmed:0, sourceCount:0};
    toolBusy = false;
    toolAnalyzing = false;
    toolCurrent = 0;
    $('#it-use').disabled = true;
    $('#it-split-field').style.display = 'none';
    $('#it-frames-field').style.display = 'none';
    $('#it-summary').textContent = t('tool.loading');
    setToolStatus('dim',t('tool.loading'));

    if(files.length === 1 && isGifFile(files[0])){
      const handled = await loadGifFile(files[0], gen);
      if(handled) return;
    }
    if(files.length === 1 && isVideoFile(files[0])){
      try{
        toolVideo = await loadVideoFile(files[0]);
      }catch(e){
        if(gen===toolGen){ toast(t('tool.videoError'),'error'); $('#it-summary').textContent=t('tool.videoUnreadable'); setToolStatus('warn',t('tool.videoUnreadable')); }
        return;
      }
      if(gen!==toolGen) return;
      $('#it-file-info').textContent = toolVideo.duration > 0
        ? t('tool.fileInfoVideo',{name:toolVideo.name,w:toolVideo.width,h:toolVideo.height,dur:toolVideo.duration.toFixed(1)})
        : t('tool.fileInfoImage',{name:toolVideo.name,w:toolVideo.width,h:toolVideo.height});
      if(toolVideo.duration > 0){
        toolDur = Math.min(10, Math.max(0.5, Math.round(toolVideo.duration * 10) / 10));
        const ds = $('#it-dur');
        if(ds) ds.value = Math.min(10, Math.max(0.5, toolDur));
        const dl = $('#it-dur-val');
        if(dl) dl.textContent = toolDur.toFixed(1) + ' s';
      }
      const suggested = toolVideo.duration > 0
        ? Math.max(1, Math.min(UNIFI_IMG.DEFAULT_MAX_FRAMES, Math.max(4, Math.round(toolVideo.duration * UNIFI_IMG.DEFAULT_FPS))))
        : Math.min(UNIFI_IMG.DEFAULT_MAX_FRAMES, 12);
      $('#it-frames-field').style.display = '';
      $('#it-frames-label').textContent = t('tool.framesExtract');
      $('#it-frames-hint').textContent = t('tool.framesHintVideo',{n:suggested,fps:UNIFI_IMG.DEFAULT_FPS});
      framesInput.max = UNIFI_IMG.MAX_FRAMES;
      framesInput.disabled = false;
      framesInput.value = suggested;
      await extractVideoFrames(gen);
      return;
    }

    if(files.some(isVideoFile)){
      toast(t('tool.videoOnly'),'error');
      $('#it-summary').textContent = t('tool.choosePrompt');
      setToolStatus('dim','');
      return;
    }

    try{
      for(const f of files){
        const loaded = await loadImageFile(f);
        if(gen!==toolGen){ URL.revokeObjectURL(loaded.url); return; }
        toolImages.push(loaded);
      }
    }catch(e){
      if(gen===toolGen){ toast(t('tool.imageError'),'error'); $('#it-summary').textContent=t('tool.imageUnreadable'); setToolStatus('warn',t('tool.imageUnreadable')); }
      return;
    }
    if(gen!==toolGen) return;

    if(toolImages.length > UNIFI_IMG.MAX_FRAMES){
      toast(t('tool.maxImages',{n:UNIFI_IMG.MAX_FRAMES}),'info');
      toolImages = toolImages.slice(0, UNIFI_IMG.MAX_FRAMES);
    }

    if(toolImages.length === 1){
      const im = toolImages[0];
      $('#it-frames-label').textContent = t('tool.framesLabel');
      const compatible = im.height === 240 && im.width >= 240 && im.width % 240 === 0;
      const autoFrames = compatible ? im.width/240 : 1;
      $('#it-file-info').textContent = t('tool.fileInfoImage',{name:im.name,w:im.width,h:im.height});
      $('#it-split-field').style.display = '';
      splitInput.checked = compatible;
      framesInput.max = UNIFI_IMG.MAX_FRAMES;
      framesInput.disabled = !compatible;
      framesInput.value = Math.min(UNIFI_IMG.MAX_FRAMES, autoFrames);
      $('#it-frames-field').style.display = '';
      updateImageFramesHint();
      rebuildToolFrames();
    } else if(toolImages.length > 1){
      $('#it-file-info').textContent = `${toolImages.length} ${t('common.images')} — ${t('tool.hintMulti')}`;
      $('#it-frames-field').style.display = 'none';
      rebuildToolFrames();
    }
  };

  splitInput.onchange = ()=>{
    const im = toolImages[0]; if(!im) return;
    if(splitInput.checked){
      framesInput.disabled = false;
      let cur = parseInt(framesInput.value,10);
      if(!Number.isFinite(cur) || cur < 2){
        cur = (im.height === 240 && im.width >= 240 && im.width % 240 === 0)
          ? im.width/240
          : Math.max(2, Math.round(im.width / Math.max(1, im.height)));
      }
      framesInput.value = Math.min(UNIFI_IMG.MAX_FRAMES, cur);
    } else {
      framesInput.disabled = true;
      framesInput.value = 1;
    }
    updateImageFramesHint();
    rebuildToolFrames();
  };
  framesInput.oninput = ()=>{
    if(toolVideo) scheduleVideoExtract();
    else if(toolGif) scheduleGifExtract();
    else rebuildToolFrames();
  };
  $('#it-fit').onchange = (e)=>{
    toolFit = e.target.value;
    $('#it-bg-field').style.display = toolFit==='contain' ? '' : 'none';
    drawToolCurrent();
    if(toolFrames.length) scheduleAnalyze();
  };
  $('#it-bg').oninput = (e)=>{ toolBg = e.target.value; drawToolCurrent(); if(toolFrames.length) scheduleAnalyze(); };
  $('#it-dur').oninput = (e)=>{
    toolDur = parseFloat(e.target.value) || 3;
    $('#it-dur-val').textContent = toolDur.toFixed(1)+' s';
    updateToolSummary();
    startToolPreview();
  };
  $('#it-use').onclick = useToolResult;
}

function setToolStatus(cls, text){
  const el = $('#it-status');
  if(!el) return;
  if(!text){ el.style.display='none'; el.textContent=''; return; }
  el.style.display='';
  el.className = 'badge '+cls;
  el.textContent = text;
}

function updateImageFramesHint(){
  const hint = $('#it-frames-hint');
  if(!hint) return;
  const split = $('#it-split') && $('#it-split').checked;
  const n = Math.max(1, parseInt($('#it-frames').value,10) || 1);
  if(toolImages.length > 1){
    hint.textContent = t('tool.hintMulti');
  } else if(split){
    hint.textContent = t('tool.hintSplit',{n:n});
  } else {
    hint.textContent = t('tool.hintStill');
  }
}

let toolVideoDebounce = null;
function scheduleVideoExtract(){
  if(toolVideoDebounce) clearTimeout(toolVideoDebounce);
  toolVideoDebounce = setTimeout(()=>{
    toolVideoDebounce = null;
    if(toolVideo) extractVideoFrames(toolGen);
  }, 350);
}

async function extractVideoFrames(gen){
  if(!toolVideo) return;
  toolBusy = true;
  toolAnalyzing = false;
  toolAnalyzeToken++;
  if(toolAnalyzeTimer){ clearTimeout(toolAnalyzeTimer); toolAnalyzeTimer=null; }
  toolFrames = [];
  toolOut = {frames:[], blob:null, size:0, trimmed:0, sourceCount:0};
  if(toolPreviewTimer){ clearInterval(toolPreviewTimer); toolPreviewTimer=null; }
  const useBtn = $('#it-use'); if(useBtn) useBtn.disabled = true;
  const summary = $('#it-summary'); if(summary) summary.textContent = t('tool.extracting');
  const fpsEl = $('#it-fps'); if(fpsEl) fpsEl.textContent = '';
  setToolStatus('dim',t('tool.extractingShort'));
  const framesInput = $('#it-frames');
  let n = parseInt(framesInput.value,10);
  if(!Number.isFinite(n) || n < 1) n = 1;
  n = Math.min(UNIFI_IMG.MAX_FRAMES, n);
  framesInput.value = n;

  const v = toolVideo;
  const frames = [];
  for(let i=0;i<n;i++){
    if(gen!==toolGen) return;
    const seekTime = v.duration > 0
      ? Math.min(Math.max(0, v.duration - 0.02), ((i + 0.5) / n) * v.duration)
      : 0;
    await seekVideo(v.el, seekTime);
    if(gen!==toolGen) return;
    const w = v.width || v.el.videoWidth || 240;
    const h = v.height || v.el.videoHeight || 240;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d');
    try{ ctx.drawImage(v.el, 0, 0, w, h); }catch(e){}
    frames.push({img:c, sx:0, sy:0, sw:w, sh:h});
  }
  if(gen!==toolGen) return;
  toolFrames = frames;
  toolCurrent = 0;
  toolBusy = false;
  scheduleAnalyze();
}

function rebuildToolFrames(){
  if(toolVideo){ updateToolSummary(); return; }
  toolFrames = [];
  toolOut = {frames:[], blob:null, size:0, trimmed:0, sourceCount:0};
  if(!toolImages.length){
    toolBusy = false;
    toolAnalyzing = false;
    toolAnalyzeToken++;
    if(toolAnalyzeTimer){ clearTimeout(toolAnalyzeTimer); toolAnalyzeTimer=null; }
    updateToolSummary();
    startToolPreview();
    return;
  }
  if(toolImages.length > 1){
    for(const im of toolImages){
      toolFrames.push({img:im.img, sx:0, sy:0, sw:im.width, sh:im.height});
    }
  } else {
    const im = toolImages[0];
    const split = $('#it-split') && $('#it-split').checked;
    if(!split){
      toolFrames.push({img:im.img, sx:0, sy:0, sw:im.width, sh:im.height});
    } else {
      const framesInput = $('#it-frames');
      let n = parseInt(framesInput.value,10);
      if(!Number.isFinite(n) || n < 1) n = 1;
      n = Math.min(UNIFI_IMG.MAX_FRAMES, n);
      framesInput.value = n;
      const sw = im.width / n;
      for(let i=0;i<n;i++){
        toolFrames.push({img:im.img, sx:i*sw, sy:0, sw, sh:im.height});
      }
    }
    updateImageFramesHint();
  }
  toolCurrent = 0;
  toolBusy = false;
  scheduleAnalyze();
}

function drawFrameTo(ctx, frame, dx, dy, size, fit, bg, zoom, panX, panY){
  const z = zoom || 1;
  const px = panX || 0;
  const py = panY || 0;
  ctx.save();
  ctx.beginPath();
  ctx.rect(dx, dy, size, size);
  ctx.clip();
  if(fit === 'contain'){
    ctx.fillStyle = bg;
    ctx.fillRect(dx, dy, size, size);
  } else {
    ctx.clearRect(dx, dy, size, size);
  }
  const baseScale = fit === 'contain'
    ? Math.min(size / frame.sw, size / frame.sh)
    : Math.max(size / frame.sw, size / frame.sh);
  const scale = baseScale * z;
  const dw = frame.sw * scale;
  const dh = frame.sh * scale;
  const ox = dx + (size - dw) / 2 + px * size;
  const oy = dy + (size - dh) / 2 + py * size;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(frame.img, frame.sx, frame.sy, frame.sw, frame.sh, ox, oy, dw, dh);
  ctx.restore();
}

const PNG_CRC_TABLE = (()=>{
  const t = new Uint32Array(256);
  for(let n=0;n<256;n++){
    let c = n;
    for(let k=0;k<8;k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();
function pngCrc32(bytes, offset, length){
  let c = 0xffffffff;
  for(let i=0;i<length;i++) c = PNG_CRC_TABLE[(c ^ bytes[offset + i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type, data){
  const typeBytes = new TextEncoder().encode(type);
  const out = new Uint8Array(12 + data.length);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, data.length);
  out.set(typeBytes, 4);
  out.set(data, 8);
  dv.setUint32(8 + data.length, pngCrc32(out, 4, 4 + data.length));
  return out;
}
async function zlibDeflate(bytes){
  if(typeof CompressionStream === 'undefined') throw new Error('no compression');
  const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
async function encodeIndexedPng(canvas, width, height){
  const ctx = canvas.getContext('2d');
  const data = ctx.getImageData(0, 0, width, height).data;
  const counts = new Uint32Array(32768);
  const sumR = new Uint32Array(32768);
  const sumG = new Uint32Array(32768);
  const sumB = new Uint32Array(32768);
  const pxCount = width * height;
  for(let p=0;p<pxCount;p++){
    const i = p * 4;
    const a = data[i+3];
    let r = data[i], g = data[i+1], b = data[i+2];
    if(a !== 255){ r = Math.round(r * a / 255); g = Math.round(g * a / 255); b = Math.round(b * a / 255); }
    const q = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    counts[q]++;
    sumR[q] += r; sumG[q] += g; sumB[q] += b;
  }
  const used = [];
  for(let q=0;q<32768;q++) if(counts[q]) used.push(q);
  used.sort((a,b)=>counts[b]-counts[a]);
  const paletteBins = used.slice(0, 256);
  if(!paletteBins.length) paletteBins.push(0);
  const palette = paletteBins.map(q=>{
    const c = counts[q] || 1;
    return [Math.round(sumR[q]/c), Math.round(sumG[q]/c), Math.round(sumB[q]/c)];
  });
  const binMap = new Int16Array(32768).fill(-1);
  for(const q of used){
    const c = counts[q];
    const r = sumR[q]/c, g = sumG[q]/c, b = sumB[q]/c;
    let best = 0, bestD = Infinity;
    for(let j=0;j<palette.length;j++){
      const dr = r - palette[j][0], dg = g - palette[j][1], db = b - palette[j][2];
      const d = dr*dr + dg*dg + db*db;
      if(d < bestD){ bestD = d; best = j; if(d === 0) break; }
    }
    binMap[q] = best;
  }
  const indices = new Uint8Array(pxCount);
  for(let p=0;p<pxCount;p++){
    const i = p * 4;
    const a = data[i+3];
    let r = data[i], g = data[i+1], b = data[i+2];
    if(a !== 255){ r = Math.round(r * a / 255); g = Math.round(g * a / 255); b = Math.round(b * a / 255); }
    const q = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    indices[p] = binMap[q] & 0xff;
  }
  const rowSize = width + 1;
  const raw = new Uint8Array(rowSize * height);
  for(let y=0;y<height;y++){
    const ro = y * rowSize;
    raw[ro] = 0;
    raw.set(indices.subarray(y * width, (y + 1) * width), ro + 1);
  }
  const compressed = await zlibDeflate(raw);
  const ihdr = new Uint8Array(13);
  const idv = new DataView(ihdr.buffer);
  idv.setUint32(0, width);
  idv.setUint32(4, height);
  ihdr[8] = 8; ihdr[9] = 3; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const plte = new Uint8Array(palette.length * 3);
  palette.forEach((c, i)=>{ plte[i*3] = c[0]; plte[i*3+1] = c[1]; plte[i*3+2] = c[2]; });
  const signature = new Uint8Array([137,80,78,71,13,10,26,10]);
  return new Blob([signature, pngChunk('IHDR', ihdr), pngChunk('PLTE', plte), pngChunk('IDAT', compressed)], {type:'image/png'});
}

async function buildSpriteBlob(frames, fit, bg, zoom, panX, panY){
  const size = UNIFI_IMG.FRAME_SIZE;
  const canvas = document.createElement('canvas');
  canvas.width = size * frames.length;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  for(let i=0;i<frames.length;i++){
    drawFrameTo(ctx, frames[i], i*size, 0, size, fit, bg, zoom, panX, panY);
  }
  try{
    const blob = await encodeIndexedPng(canvas, canvas.width, canvas.height);
    if(blob && blob.size > 0) return blob;
  }catch(e){}
  return new Promise((resolve,reject)=>{
    canvas.toBlob((blob)=>{
      if(blob) resolve(blob);
      else reject(new Error(t('tool.pngError')));
    }, 'image/png');
  });
}

function pickFrames(frames, count){
  if(count >= frames.length) return frames.slice();
  if(count <= 1) return [frames[0]];
  const out = [];
  for(let i=0;i<count;i++){
    const idx = Math.round(i * (frames.length - 1) / (count - 1));
    if(out.length && out[out.length-1] === frames[idx]) continue;
    out.push(frames[idx]);
  }
  return out;
}

function effectiveToolFrames(){
  return (toolOut.frames && toolOut.frames.length) ? toolOut.frames : toolFrames;
}

function scheduleAnalyze(){
  toolAnalyzeToken++;
  if(toolAnalyzeTimer) clearTimeout(toolAnalyzeTimer);
  toolOut = {frames:[], blob:null, size:0, trimmed:0, sourceCount:toolFrames.length};
  toolAnalyzing = true;
  const useBtn = $('#it-use'); if(useBtn) useBtn.disabled = true;
  updateToolSummary();
  startToolPreview();
  toolAnalyzeTimer = setTimeout(()=>{
    toolAnalyzeTimer = null;
    analyzeToolOutput();
  }, 30);
}

async function analyzeToolOutput(){
  const token = ++toolAnalyzeToken;
  if(toolAnalyzeTimer){ clearTimeout(toolAnalyzeTimer); toolAnalyzeTimer=null; }
  const src = toolFrames.slice();
  if(!src.length){
    toolAnalyzing = false;
    toolOut = {frames:[], blob:null, size:0, trimmed:0, sourceCount:0};
    updateToolSummary();
    startToolPreview();
    return;
  }
  toolAnalyzing = true;
  const useBtn = $('#it-use'); if(useBtn) useBtn.disabled = true;
  updateToolSummary();
  const fit = toolFit, bg = toolBg, zoom = toolZoom, panX = toolPanX, panY = toolPanY;
  try{
    let blob = await buildSpriteBlob(src, fit, bg, zoom, panX, panY);
    if(token!==toolAnalyzeToken) return;
    let frames = src;
    let trimmed = 0;
    if(blob.size > UNIFI_IMG.MAX_BYTES && src.length > 1){
      let lo = 1, hi = src.length - 1;
      let best = null, bestBlob = null;
      while(lo <= hi){
        if(token!==toolAnalyzeToken) return;
        const mid = Math.floor((lo + hi) / 2);
        const picked = pickFrames(src, mid);
        const b = await buildSpriteBlob(picked, fit, bg, zoom, panX, panY);
        if(token!==toolAnalyzeToken) return;
        if(b.size <= UNIFI_IMG.MAX_BYTES){ best = picked; bestBlob = b; lo = mid + 1; }
        else hi = mid - 1;
      }
      if(!best){
        const b1 = await buildSpriteBlob([src[0]], fit, bg, zoom, panX, panY);
        if(token!==toolAnalyzeToken) return;
        best = [src[0]];
        bestBlob = b1;
      }
      frames = best;
      blob = bestBlob;
      trimmed = src.length - best.length;
    }
    if(blob.size > UNIFI_IMG.MAX_BYTES){
      toolOut = {frames:[], blob:null, size:blob.size, trimmed, sourceCount:src.length};
    } else {
      toolOut = {frames, blob, size:blob.size, trimmed, sourceCount:src.length};
    }
  }catch(e){
    if(token!==toolAnalyzeToken) return;
    toolOut = {frames:[], blob:null, size:0, trimmed:0, sourceCount:src.length, error:e.message || t('tool.error')};
  } finally {
    if(token===toolAnalyzeToken){
      toolAnalyzing = false;
      if(useBtn) useBtn.disabled = !toolOut.blob;
      toolCurrent = 0;
      updateToolSummary();
      startToolPreview();
    }
  }
}

async function ensureToolOutput(){
  if(toolAnalyzeTimer){ clearTimeout(toolAnalyzeTimer); toolAnalyzeTimer=null; }
  if(!toolOut.blob){
    await analyzeToolOutput();
  }
  if(!toolOut.blob){
    throw new Error(toolOut.error || t('tool.tooHeavy'));
  }
  return toolOut;
}

function drawToolCurrent(){
  const frames = effectiveToolFrames();
  if(!frames.length) return;
  const c = $('#it-preview'); if(!c) return;
  const ctx = c.getContext('2d');
  ctx.clearRect(0,0,240,240);
  ctx.fillStyle = '#000';
  ctx.fillRect(0,0,240,240);
  drawFrameTo(ctx, frames[toolCurrent % frames.length], 0, 0, 240, toolFit, toolBg, toolZoom, toolPanX, toolPanY);
}

function updateToolSummary(){
  const summary = $('#it-summary');
  if(!summary) return;
  const fpsEl = $('#it-fps');
  if(toolBusy){
    setToolStatus('dim',t('tool.extractingShort'));
    return;
  }
  if(toolAnalyzing){
    summary.textContent = t('tool.analyzing');
    if(fpsEl) fpsEl.textContent = '';
    setToolStatus('dim',t('tool.analyzingShort'));
    return;
  }
  if(!toolFrames.length){
    summary.textContent = t('tool.summaryPlaceholder');
    if(fpsEl) fpsEl.textContent = '';
    setToolStatus('', '');
    return;
  }
  if(toolOut.error){
    summary.textContent = toolOut.error;
    if(fpsEl) fpsEl.textContent = '';
    setToolStatus('warn',t('tool.error'));
    return;
  }
  if(!toolOut.blob){
    if(toolOut.size > UNIFI_IMG.MAX_BYTES){
      summary.textContent = t('tool.tooBigSummary');
      if(fpsEl) fpsEl.textContent = '';
      setToolStatus('warn',t('tool.tooBigShort'));
    } else {
      summary.textContent = t('tool.ready');
      if(fpsEl) fpsEl.textContent = '';
      setToolStatus('','');
    }
    return;
  }
  const n = toolOut.frames.length;
  const ko = Math.max(1, Math.round(toolOut.size / 1024));
  const framesUnit = t(n>1?'common.frames':'common.frame');
  summary.textContent = t('tool.summaryInfo',{n:n,frames:framesUnit,dur:toolDur.toFixed(1),fps:(n/toolDur).toFixed(1),perSec:t('tool.perSec')});
  if(fpsEl) fpsEl.textContent = `${(n/toolDur).toFixed(1)} ${t('tool.perSecond')}`;
  if(toolOut.trimmed > 0){
    setToolStatus('warn', t('tool.autoAdjusted',{n:n,frames:framesUnit,total:toolOut.sourceCount,ko:ko}));
  } else {
    setToolStatus('ok', t('tool.conform',{ko:ko}));
  }
}

function startToolPreview(){
  if(toolBusy) return;
  if(toolPreviewTimer){ clearInterval(toolPreviewTimer); toolPreviewTimer=null; }
  const frames = effectiveToolFrames();
  if(!frames.length){
    const c = $('#it-preview');
    if(c){ const ctx = c.getContext('2d'); ctx.fillStyle = '#000'; ctx.fillRect(0,0,240,240); }
    return;
  }
  toolCurrent = 0;
  drawToolCurrent();
  const frameMs = Math.max(30, (toolDur * 1000) / frames.length);
  toolPreviewTimer = setInterval(()=>{
    if(!$('#it-preview')){ clearInterval(toolPreviewTimer); toolPreviewTimer=null; return; }
    const fr = effectiveToolFrames();
    if(!fr.length) return;
    toolCurrent = (toolCurrent + 1) % fr.length;
    drawToolCurrent();
  }, frameMs);
}

async function useToolResult(){
  if(!toolFrames.length || !currentProfile()) return;
  const gen = toolGen;
  const btn = $('#it-use');
  const old = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<span class="spin"></span><span>'+esc(t('tool.preparing'))+'</span>';
  try{
    const out = await ensureToolOutput();
    if(gen !== toolGen) return;
    const frames = out.frames;
    const n = frames.length;
    const blob = out.blob;
    const srcName = toolVideo ? toolVideo.name : (toolImages[0] ? toolImages[0].name : 'image');
    const base = slugify((srcName || 'image').replace(/\.[^.]+$/,''));
    const fname = base + '.png';
    const durationMs = Math.max(100, Math.round(toolDur*1000));
    const fd = new FormData();
    fd.append('kind','image');
    fd.append('file', new File([blob], fname, {type:'image/png'}));
    await api(`/api/profiles/${enc(selectedName)}/upload`, {method:'POST', body:fd});
    const updated = await api(`/api/profiles/${enc(selectedName)}/metadata`, {
      method:'PUT', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ welcome: { enabled:true, loop:true, count:n, durationMs } })
    });
    replaceProfile(updated);
    bumpRev(selectedName);
    pending.count = n; pending.durationMs = toolDur; pending.loop = true; pending.welcomeEnabled = true;
    dirty = true;
    closeModal();
    render();
    toast(t('tool.readyToast',{n:n,frames:t(n>1?'common.frames':'common.frame'),ko:Math.max(1,Math.round(blob.size/1024))}),'success');
  }catch(e){
    toast(humanErr(e),'error');
    btn.disabled = false; btn.innerHTML = old;
  }
}


/* ---------- sound tool ---------- */
let soundToolGen = 0;
let soundToolBuffer = null;
let soundToolOut = null;
let soundToolUrl = null;
let soundBankAudio = null;

function setSoundStatus(cls, text){
  const el = $('#st-status'); if(!el) return;
  if(!text){ el.style.display='none'; el.textContent=''; return; }
  el.style.display=''; el.className='badge '+cls; el.textContent=text;
}

function openSoundTool(){
  if(!currentProfile()) return;
  soundToolGen++;
  if(soundToolUrl){ URL.revokeObjectURL(soundToolUrl); soundToolUrl = null; }
  soundToolBuffer = null; soundToolOut = null;

  openModal(`
    <div class="modal-head">
      <h3>${esc(t('tool.s.title'))}</h3>
      <button class="modal-x" data-close>${icon('x')}</button>
    </div>
    <div class="modal-body">
      <div class="constraints">
        <span class="badge dim">${esc(t('tool.s.c1'))}</span>
        <span class="badge dim">${esc(t('tool.s.size'))}</span>
        <span class="badge dim">${esc(t('tool.s.c3'))}</span>
      </div>
      <div class="tool-grid">
        <div style="display:flex;flex-direction:column;gap:14px">
          <div class="field">
            <label>${esc(t('tool.s.fileLabel'))}</label>
            <button class="btn btn-primary" id="st-pick">${icon('upload')}${esc(t('tool.s.pick'))}</button>
            <input type="file" id="st-files" accept="audio/*,.mp3,.ogg,.wav,.m4a,.aac,.flac" hidden>
            <button class="btn btn-sm" id="st-bank-toggle" type="button">${icon('music')}${esc(t('soundbank.button'))}</button>
            <span class="hint" id="st-info">${esc(t('tool.s.ready'))}</span>
          </div>
          <div id="st-bank-panel" style="display:none;border:1px solid var(--line);border-radius:12px;padding:10px;background:rgba(0,0,0,.18)">
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center">
              <input type="text" id="st-bank-q" placeholder="${esc(t('soundbank.placeholder'))}" style="flex:1;min-width:140px;background:#0a1220;border:1px solid var(--line-strong);border-radius:10px;padding:.5rem .6rem;color:var(--text)">
              <button class="btn btn-sm" id="st-bank-search" type="button">${esc(t('soundbank.search'))}</button>
            </div>
            <label style="display:flex;align-items:center;gap:6px;font-size:.76rem;color:var(--text-dim);margin-top:6px"><input type="checkbox" id="st-bank-cc0" checked style="width:auto">${esc(t('soundbank.cc0'))}</label>
            <div class="hint" id="st-bank-status" style="margin-top:6px"></div>
            <div id="st-bank-grid" class="sound-grid"></div>
            <div class="hint" style="margin-top:6px;opacity:.65">${esc(t('soundbank.attribution'))}</div>
          </div>
          <div class="field">
            <label style="display:flex;align-items:center;gap:8px;font-size:.86rem;color:var(--text)">
              <input type="checkbox" id="st-normalize" checked style="width:auto">
              ${esc(t('tool.s.normalize'))}
            </label>
          </div>
          <div class="note info">${esc(t('tool.s.hint'))}</div>
        </div>
        <div class="preview-box">
          <audio id="st-preview" controls style="width:100%"></audio>
          <div class="tool-summary" id="st-summary">${esc(t('tool.s.ready'))}</div>
          <div id="st-status" class="badge ok" style="display:none"></div>
        </div>
      </div>
    </div>
    <div class="modal-foot">
      <button class="btn" data-close>${esc(t('common.cancel'))}</button>
      <button class="btn btn-primary" id="st-use" disabled>${icon('check')}${esc(t('tool.s.use'))}</button>
    </div>
  `, true);

  const fileInput = $('#st-files');
  const useBtn = $('#st-use');
  $('#st-pick').onclick = ()=>fileInput.click();
  const bankPanel = $('#st-bank-panel');
  let bankSeq = 0;
  const setBankStatus = (text, kind)=>{
    const el = $('#st-bank-status'); if(!el) return;
    el.textContent = text || '';
    el.style.color = kind === 'warn' ? 'var(--warn)' : kind === 'ok' ? 'var(--ok)' : 'var(--text-dim)';
  };
  const stopBankAudio = ()=>{
    if(soundBankAudio){ try{ soundBankAudio.pause(); }catch(e){} soundBankAudio = null; }
    $('#st-bank-grid')?.querySelectorAll('[data-prev]').forEach(b=>{ b.innerHTML = icon('play'); });
  };
  const loadFreesoundSound = async (item, btn)=>{
    btn.disabled = true;
    setBankStatus(t('soundbank.downloading'), 'dim');
    try{
      const r = await fetch('/api/fsounds/' + enc(String(item.id)) + '/download');
      if(!r.ok){
        let data = null; try{ data = await r.json(); }catch(e){}
        const err = new Error(data?.error || t('soundbank.error'));
        err.key = data?.key; err.code = data?.code;
        throw err;
      }
      const blob = await r.blob();
      const ext = blob.type.includes('ogg') ? '.ogg' : blob.type.includes('wav') ? '.wav' : '.mp3';
      const file = new File([blob], 'freesound_' + item.id + ext, {type: blob.type || 'audio/mpeg'});
      const dt = new DataTransfer();
      dt.items.add(file);
      fileInput.files = dt.files;
      fileInput.dispatchEvent(new Event('change'));
      bankPanel.style.display = 'none';
      setBankStatus('', 'dim');
    }catch(e){
      toast(humanErr(e), 'error');
      setBankStatus(humanErr(e), 'warn');
      btn.disabled = false;
    }
  };
  const runSoundSearch = async (q)=>{
    if(!state.freesoundEnabled){ setBankStatus(t('soundbank.noKey'), 'warn'); return; }
    if(!q){ setBankStatus(t('soundbank.emptyQuery'), 'warn'); return; }
    const seq = ++bankSeq;
    const grid = $('#st-bank-grid');
    stopBankAudio();
    grid.innerHTML = '';
    setBankStatus(t('soundbank.loading'), 'dim');
    try{
      const cc0 = $('#st-bank-cc0').checked ? '1' : '0';
      const res = await api('/api/fsounds/search?q=' + enc(q) + '&cc0=' + cc0);
      if(seq !== bankSeq) return;
      const results = res.results || [];
      if(!results.length){ setBankStatus(t('soundbank.noResults'), 'dim'); return; }
      setBankStatus(String(results.length), 'dim');
      for(const item of results){
        const row = document.createElement('div'); row.className = 'sound-item';
        const info = document.createElement('div'); info.className = 'info';
        const nm = document.createElement('div'); nm.className = 'name'; nm.textContent = item.name || String(item.id);
        const meta = document.createElement('div'); meta.className = 'meta';
        meta.textContent = t('soundbank.meta',{user:item.username || '—',dur:(item.duration || 0).toFixed(1),license:item.license || ''});
        info.appendChild(nm); info.appendChild(meta);
        const prev = document.createElement('button'); prev.type='button'; prev.className='btn btn-sm'; prev.title=t('soundbank.preview'); prev.innerHTML=icon('play');
        prev.dataset.prev = '1';
        prev.onclick = ()=>{
          const url = '/api/fsounds/' + enc(String(item.id)) + '/download';
          if(soundBankAudio && soundBankAudio.datasetId === String(item.id) && !soundBankAudio.paused){
            stopBankAudio(); return;
          }
          stopBankAudio();
          const au = new Audio(url);
          au.datasetId = String(item.id);
          soundBankAudio = au;
          au.onended = ()=>{ if(soundBankAudio === au) stopBankAudio(); };
          au.play().then(()=>{ prev.innerHTML = icon('stop'); })
            .catch(()=>{ toast(t('toast.audioUnavailable'),'error'); stopBankAudio(); });
        };
        const use = document.createElement('button'); use.type='button'; use.className='btn btn-sm btn-primary'; use.textContent=t('soundbank.use');
        use.onclick = ()=>loadFreesoundSound(item, use);
        row.appendChild(info); row.appendChild(prev); row.appendChild(use);
        grid.appendChild(row);
      }
    }catch(e){
      if(seq !== bankSeq) return;
      toast(humanErr(e), 'error');
      setBankStatus(humanErr(e), 'warn');
    }
  };
  $('#st-bank-toggle').onclick = ()=>{
    const show = bankPanel.style.display === 'none';
    bankPanel.style.display = show ? '' : 'none';
    if(show){
      if(!state.freesoundEnabled){ setBankStatus(t('soundbank.noKey'), 'warn'); }
      else if(!$('#st-bank-grid').children.length){ $('#st-bank-q').value = 'chime'; runSoundSearch('chime'); }
      $('#st-bank-q').focus();
    } else stopBankAudio();
  };
  $('#st-bank-search').onclick = ()=>runSoundSearch($('#st-bank-q').value.trim());
  $('#st-bank-cc0').onchange = ()=>{ const q = $('#st-bank-q').value.trim(); if(q) runSoundSearch(q); };
  $('#st-bank-q').addEventListener('keydown', (e)=>{ if(e.key === 'Enter'){ e.preventDefault(); runSoundSearch($('#st-bank-q').value.trim()); } });
  fileInput.onchange = async ()=>{
    const f = fileInput.files[0];
    fileInput.value = '';
    if(!f) return;
    const gen = ++soundToolGen;
    useBtn.disabled = true;
    if(soundToolUrl){ URL.revokeObjectURL(soundToolUrl); soundToolUrl = null; }
    soundToolBuffer = null; soundToolOut = null;
    const audio = $('#st-preview'); if(audio) audio.removeAttribute('src');
    $('#st-summary').textContent = t('tool.s.processing');
    setSoundStatus('dim', t('tool.s.processing'));
    try{
      const AC = window.AudioContext || window.webkitAudioContext;
      if(!AC) throw new Error(t('tool.s.error'));
      const ctx = new AC();
      let buffer;
      try{
        const ab = await f.arrayBuffer();
        buffer = await new Promise((resolve,reject)=>{
          const p = ctx.decodeAudioData(ab, resolve, reject);
          if(p && p.then) p.then(resolve, reject);
        });
      } finally {
        try{ ctx.close(); }catch(e){}
      }
      if(gen !== soundToolGen) return;
      soundToolBuffer = buffer;
      $('#st-info').textContent = t('tool.s.info',{name:f.name,dur:buffer.duration.toFixed(1),ch:buffer.numberOfChannels,rate:buffer.sampleRate});
      processSoundTool(gen, f.name);
    }catch(e){
      if(gen !== soundToolGen) return;
      soundToolBuffer = null; soundToolOut = null; useBtn.disabled = true;
      $('#st-summary').textContent = t('tool.s.decodeError');
      setSoundStatus('warn', t('tool.s.decodeError'));
      toast(t('tool.s.decodeError'),'error');
    }
  };
  $('#st-normalize').onchange = ()=>{ if(soundToolBuffer) processSoundTool(soundToolGen, null); };
  useBtn.onclick = useSoundToolResult;
}

function processSoundTool(gen, srcName){
  if(!soundToolBuffer) return;
  const normalize = $('#st-normalize') ? $('#st-normalize').checked : true;
  try{
    const out = buildConstrainedWav(soundToolBuffer, normalize);
    if(gen !== soundToolGen) return;
    if(soundToolUrl) URL.revokeObjectURL(soundToolUrl);
    soundToolUrl = URL.createObjectURL(out.blob);
    if(srcName) soundToolOut = { blob: out.blob, filename: slugify((srcName || 'son').replace(/\.[^.]+$/,'')) + '.wav', duration: out.duration, sampleRate: out.rate, trimmed: out.trimmed, normalized: out.normalized, size: out.size };
    else if(soundToolOut){ soundToolOut.blob = out.blob; soundToolOut.duration = out.duration; soundToolOut.sampleRate = out.rate; soundToolOut.trimmed = out.trimmed; soundToolOut.normalized = out.normalized; soundToolOut.size = out.size; }
    else soundToolOut = { blob: out.blob, filename: 'son.wav', duration: out.duration, sampleRate: out.rate, trimmed: out.trimmed, normalized: out.normalized, size: out.size };
    const audio = $('#st-preview'); if(audio){ audio.src = soundToolUrl; audio.load(); }
    const ko = Math.max(1, Math.round(out.size / 1024));
    $('#st-summary').textContent = t('tool.s.summary',{dur:out.duration.toFixed(1),rate:out.rate,ko:ko});
    const trimTxt = out.trimmed ? t('tool.s.trimmed',{dur:out.duration.toFixed(1)}) : '';
    const normTxt = out.normalized ? t('tool.s.normalized') : '';
    if(out.adjusted){
      setSoundStatus('warn', t('tool.s.auto',{rate:out.rate,trim:trimTxt,ko:ko}));
    } else {
      setSoundStatus('ok', t('tool.s.conform',{rate:out.rate,norm:normTxt,ko:ko}));
    }
    $('#st-use').disabled = false;
  }catch(e){
    if(gen !== soundToolGen) return;
    soundToolOut = null; $('#st-use').disabled = true;
    $('#st-summary').textContent = t('tool.s.error');
    setSoundStatus('warn', t('tool.s.error'));
    toast(t('tool.s.error'),'error');
  }
}

function buildConstrainedWav(buffer, normalize){
  const LIMIT = 1048576, HEADER = 44, MAX_DATA = LIMIT - HEADER;
  const srcRate = buffer.sampleRate, srcLen = buffer.length;
  const candidates = [48000, 44100, 32000, 24000, 22050, 16000, 11025, 8000];
  const allowed = candidates.filter(r=>r <= srcRate);
  if(!allowed.length) allowed.push(Math.round(srcRate));
  let chosen = null;
  for(const r of allowed){
    const full = Math.floor(srcLen * r / srcRate);
    if(HEADER + full * 2 <= MAX_DATA){ chosen = r; break; }
  }
  let rate, samples, trimmed = false;
  if(chosen){ rate = chosen; samples = Math.floor(srcLen * rate / srcRate); }
  else {
    rate = allowed[allowed.length - 1];
    const full = Math.floor(srcLen * rate / srcRate);
    samples = Math.min(full, Math.floor(MAX_DATA / 2));
    trimmed = samples < full;
  }
  const channels = [];
  for(let c=0;c<buffer.numberOfChannels;c++) channels.push(buffer.getChannelData(c));
  const ratio = srcRate / rate;
  const maxSrc = Math.min(srcLen, Math.ceil(samples * ratio) + 2);
  let peak = 0;
  for(let c=0;c<channels.length;c++){
    const d = channels[c];
    for(let i=0;i<maxSrc;i++){ const v = d[i]; const a = v < 0 ? -v : v; if(a > peak) peak = a; }
  }
  let gain = 1;
  if(normalize && peak > 0){ gain = Math.min(8, 0.95 / peak); }
  const out = new Int16Array(samples);
  for(let i=0;i<samples;i++){
    const pos = i * ratio;
    const i0 = Math.min(srcLen - 1, Math.floor(pos));
    const i1 = Math.min(srcLen - 1, i0 + 1);
    const frac = pos - Math.floor(pos);
    let v = 0;
    for(let c=0;c<channels.length;c++){
      const d = channels[c];
      v += d[i0] * (1 - frac) + d[i1] * frac;
    }
    v = (v / channels.length) * gain;
    if(v > 1) v = 1; else if(v < -1) v = -1;
    out[i] = v < 0 ? Math.round(v * 32768) : Math.round(v * 32767);
  }
  if(trimmed){
    const fade = Math.min(samples, Math.floor(rate * 0.02));
    for(let i=0;i<fade;i++){
      const idx = samples - fade + i;
      out[idx] = Math.round(out[idx] * (i / fade));
    }
  }
  const ab = new ArrayBuffer(HEADER + samples * 2);
  const dv = new DataView(ab);
  const ws = (o,s)=>{ for(let i=0;i<s.length;i++) dv.setUint8(o+i, s.charCodeAt(i)); };
  ws(0,'RIFF'); dv.setUint32(4, 36 + samples * 2, true);
  ws(8,'WAVE'); ws(12,'fmt '); dv.setUint32(16, 16, true);
  dv.setUint16(20, 1, true); dv.setUint16(22, 1, true);
  dv.setUint32(24, rate, true); dv.setUint32(28, rate * 2, true);
  dv.setUint16(32, 2, true); dv.setUint16(34, 16, true);
  ws(36,'data'); dv.setUint32(40, samples * 2, true);
  for(let i=0;i<samples;i++) dv.setInt16(HEADER + i * 2, out[i], true);
  const blob = new Blob([ab], {type:'audio/wav'});
  return {
    blob,
    rate,
    duration: samples / rate,
    trimmed,
    normalized: normalize && peak > 0,
    adjusted: trimmed || rate !== Math.min(48000, srcRate),
    size: blob.size,
  };
}

async function useSoundToolResult(){
  if(!soundToolOut || !currentProfile()) return;
  const gen = soundToolGen;
  const btn = $('#st-use');
  const old = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<span class="spin"></span><span>'+esc(t('tool.preparing'))+'</span>';
  try{
    const out = soundToolOut;
    const fd = new FormData();
    fd.append('kind','sound');
    fd.append('file', new File([out.blob], out.filename, {type:'audio/wav'}));
    const updated = await api(`/api/profiles/${enc(selectedName)}/upload`, {method:'POST', body:fd});
    if(gen !== soundToolGen) return;
    replaceProfile(updated);
    bumpRev(selectedName);
    pending.ringEnabled = true;
    dirty = true;
    closeModal();
    render();
    toast(t('tool.s.readyToast',{dur:out.duration.toFixed(1),ko:Math.max(1,Math.round(out.size/1024))}),'success');
  }catch(e){
    toast(humanErr(e),'error');
    btn.disabled = false; btn.innerHTML = old;
  }
}

/* ---------- boot & wiring ---------- */
$('#lang-select').onchange = (e)=>{
  const next = e.target.value;
  if(!SUPPORTED_LANGS.includes(next)) return;
  lang = next;
  try{ localStorage.setItem('doorbell.lang', lang); }catch(err){}
  applyLanguage();
};
applyLanguage();
$('#btn-new').onclick = createProfileDialog;
$('#btn-import').onclick = importProfileDialog;
$('#btn-rename').onclick = renameProfileDialog;
$('#btn-package').onclick = openPackageDialog;
$('#btn-del').onclick = deleteProfileDialog;
$('#btn-settings').onclick = openSettings;
$('#btn-save').onclick = onSave;
$('#btn-sync').onclick = onSync;
$('#profile-select').onchange = (e)=>{
  const name = e.target.value;
  if(!name) return;
  switchSelectedProfile(name);
};

async function boot(){
  try{
    state = await api('/api/bootstrap');
    sync.supported = state.app.applyMethod === 'ipc';
    $('#app-version').textContent = 'v' + state.app.version;
    $('#boot').classList.add('hide');
    applyLanguage();
    const names = state.profiles.map(p=>p.name);
    let stored = null;
    try{ stored = localStorage.getItem('doorbell.profile'); }catch(e){}
    const last = state.status && state.status.profileName;
    // The doorbell's last applied profile is the source of truth; only fall back
    // to the browser's remembered selection when it is unknown locally.
    if(last && names.includes(last)) selectedName = last;
    else if(stored && names.includes(stored)) selectedName = stored;
    else selectedName = names[0] || null;
    try{ localStorage.setItem('doorbell.profile', selectedName || ''); }catch(e){}
    const p = currentProfile();
    if(p) initPending(p);
    render();
    if(state.app.applyMethod === 'ipc') refreshSync();
  }catch(e){
    $('#boot').classList.add('hide');
    $('#cards').innerHTML = `<div class="empty-state" style="grid-column:1/-1">${icon('alert')}<div style="color:var(--text);font-weight:700">${esc(t('boot.connectionFailed'))}</div><div>${esc(e.message)}</div></div>`;
  }
}
function startSyncAutoRefresh(){
  const refresh = ()=>{
    if(state && state.app.applyMethod === 'ipc') refreshSync({silent:true});
  };
  window.addEventListener('focus', refresh);
  document.addEventListener('visibilitychange', ()=>{ if(!document.hidden) refresh(); });
  setInterval(()=>{ if(!document.hidden) refresh(); }, 30000);
}
boot();
startSyncAutoRefresh();
