!macro customInstall
  Delete "$DESKTOP\Presa diretta 2.lnk"
  Delete "$SMPROGRAMS\Presa diretta 2.lnk"
  Delete "$DESKTOP\presa-diretta.lnk"
  Delete "$SMPROGRAMS\presa-diretta.lnk"
  Delete "$DESKTOP\Presa Diretta.lnk"
  Delete "$SMPROGRAMS\Presa Diretta.lnk"
  Delete "$DESKTOP\Presa diretta.lnk"
  CreateShortCut "$DESKTOP\Presa diretta.lnk" "$INSTDIR\${PRODUCT_FILENAME}.exe"
!macroend
