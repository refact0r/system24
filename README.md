<img src="https://raw.githubusercontent.com/refact0r/system24/main/assets/preview.png">

# system24

a customizable, tui-style discord theme. inspired by [spicetify text theme](https://github.com/spicetify/spicetify-themes/tree/master/text).

<img src="https://raw.githubusercontent.com/refact0r/system24/main/assets/flavors/system24.png">

## install

### vencord/betterdiscord (or any client that supports theme files)

1. download the theme file, [`system24.theme.css`](https://github.com/refact0r/system24/blob/main/theme/system24.theme.css). (there should be a download button at the top right of the page)
2. drag `system24.theme.css` into your theme folder. (there should be a button to open the theme folder in theme settings)
3. (optional) customize the theme by opening `system24.theme.css` and editing the CSS variables within.

### install through link

add `https://refact0r.github.io/system24/build/system24.css` to your theme import links. you will need to copy the theme variables to your quickcss in order to customize the theme.

### discord phoenix (sunbird)

there is a separate version for discord phoenix, discord's native desktop client, through [sunbird](https://github.com/sunbird-tools/sunbird). see [`phoenix`](phoenix) for install steps and supported versions.

## flavors

flavors are preset customizations for system24.

to use a flavor, follow the install instructions above but download the flavor theme file of your choice instead of `system24.theme.css`. click a flavor name below to open its theme file, or click a preview image to view it at full size.

<table>
    <tr>
        <td width="33%">
            <a href="https://github.com/refact0r/system24/blob/main/theme/flavors/system24-light.theme.css"><b>light</b></a><br>
            <a href="https://raw.githubusercontent.com/refact0r/system24/main/assets/flavors/light.png"><img src="https://raw.githubusercontent.com/refact0r/system24/main/assets/flavors/thumbs/light.jpg"></a>
        </td>
        <td width="33%">
            <a href="https://github.com/refact0r/system24/blob/main/theme/flavors/system24-auto.theme.css"><b>auto</b></a> (follows system theme)<br>
            <a href="https://raw.githubusercontent.com/refact0r/system24/main/assets/flavors/auto.png"><img src="https://raw.githubusercontent.com/refact0r/system24/main/assets/flavors/thumbs/auto.jpg"></a>
        </td>
        <td width="33%">
            <a href="https://github.com/refact0r/system24/blob/main/theme/flavors/system24-catppuccin-mocha.theme.css"><b>catppuccin mocha</b></a><br>
            <a href="https://raw.githubusercontent.com/refact0r/system24/main/assets/flavors/catppuccin-mocha.png"><img src="https://raw.githubusercontent.com/refact0r/system24/main/assets/flavors/thumbs/catppuccin-mocha.jpg"></a>
        </td>
    </tr>
    <tr>
        <td width="33%">
            <a href="https://github.com/refact0r/system24/blob/main/theme/flavors/system24-catppuccin-macchiato.theme.css"><b>catppuccin macchiato</b></a><br>
            <a href="https://raw.githubusercontent.com/refact0r/system24/main/assets/flavors/catppuccin-macchiato.png"><img src="https://raw.githubusercontent.com/refact0r/system24/main/assets/flavors/thumbs/catppuccin-macchiato.jpg"></a>
        </td>
        <td width="33%">
            <a href="https://github.com/refact0r/system24/blob/main/theme/flavors/system24-everforest.theme.css"><b>everforest</b></a><br>
            <a href="https://raw.githubusercontent.com/refact0r/system24/main/assets/flavors/everforest.png"><img src="https://raw.githubusercontent.com/refact0r/system24/main/assets/flavors/thumbs/everforest.jpg"></a>
        </td>
        <td width="33%">
            <a href="https://github.com/refact0r/system24/blob/main/theme/flavors/system24-rose-pine.theme.css"><b>rose pine</b></a><br>
            <a href="https://raw.githubusercontent.com/refact0r/system24/main/assets/flavors/rose-pine.png"><img src="https://raw.githubusercontent.com/refact0r/system24/main/assets/flavors/thumbs/rose-pine.jpg"></a>
        </td>
    </tr>
    <tr>
        <td width="33%">
            <a href="https://github.com/refact0r/system24/blob/main/theme/flavors/system24-rose-pine-moon.theme.css"><b>rose pine moon</b></a><br>
            <a href="https://raw.githubusercontent.com/refact0r/system24/main/assets/flavors/rose-pine-moon.png"><img src="https://raw.githubusercontent.com/refact0r/system24/main/assets/flavors/thumbs/rose-pine-moon.jpg"></a>
        </td>
        <td width="33%">
            <a href="https://github.com/refact0r/system24/blob/main/theme/flavors/system24-tokyo-night.theme.css"><b>tokyo night</b></a><br>
            <a href="https://raw.githubusercontent.com/refact0r/system24/main/assets/flavors/tokyo-night.png"><img src="https://raw.githubusercontent.com/refact0r/system24/main/assets/flavors/thumbs/tokyo-night.jpg"></a>
        </td>
        <td width="33%">
            <a href="https://github.com/refact0r/system24/blob/main/theme/flavors/system24-nord.theme.css"><b>nord</b></a><br>
            <a href="https://raw.githubusercontent.com/refact0r/system24/main/assets/flavors/nord.png"><img src="https://raw.githubusercontent.com/refact0r/system24/main/assets/flavors/thumbs/nord.jpg"></a>
        </td>
    </tr>
    <tr>
        <td width="33%">
            <a href="https://github.com/refact0r/system24/blob/main/theme/flavors/system24-vencord.theme.css"><b>vencord</b></a><br>
            <a href="https://raw.githubusercontent.com/refact0r/system24/main/assets/flavors/vencord.png"><img src="https://raw.githubusercontent.com/refact0r/system24/main/assets/flavors/thumbs/vencord.jpg"></a>
        </td>
        <td width="33%"></td>
        <td width="33%"></td>
    </tr>
</table>

## discord server

need help? want to give feedback? want to be notified about upcoming changes? join <https://discord.gg/nz87hXyvcy>

## contributing

this theme depends on [midnight](https://github.com/refact0r/midnight-discord) for its core styles. if you're looking to contribute, please consider which theme you actually want to work on. feel free to open an issue and ask if you're unsure.

this theme uses a dev script to check for changes in the /src .css files and combine them into a build file in /build. note that both the /src files and the /build file are tracked in git, so any changes you contribute should exist in both places!!

to run locally:

1. clone the repository.
2. run `npm i`.
3. create a `.env` file in the project root with the paths of any local theme files you want to update (comma separated)

```
DEV_OUTPUT_PATH=C:\Users\USERNAME\AppData\Roaming\Vencord\themes\system24-dev.theme.css
```

1. run `npm run dev`.
2. make changes to any file in `/src` or the main theme file. the local theme files you listed will automatically be updated, along with the build file in `/build`.
3. make a pull request with your changes!

## credits

[spicetify text theme](https://github.com/spicetify/spicetify-themes/tree/master/text) for primary design inspiration.

thanks to all the [contributors](https://github.com/refact0r/system24/graphs/contributors)!
