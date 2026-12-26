// Licy Model Motion 236df37 (MIT). See THIRD_PARTY_NOTICES.md.
globalThis.__agPrismBorealisMotion = (() => {
  const brandLogos = {"Gemini":{"color":"data:image/svg+xml;base64,PHN2ZyBoZWlnaHQ9IjQ4IiBzdHlsZT0iZmxleDpub25lO2xpbmUtaGVpZ2h0OjEiIHZpZXdCb3g9IjAgMCAyNCAyNCIgd2lkdGg9IjQ4IiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjx0aXRsZT5HZW1pbmk8L3RpdGxlPjxwYXRoIGQ9Ik0yMC42MTYgMTAuODM1YTE0LjE0NyAxNC4xNDcgMCAwMS00LjQ1LTMuMDAxIDE0LjExMSAxNC4xMTEgMCAwMS0zLjY3OC02LjQ1Mi41MDMuNTAzIDAgMDAtLjk3NSAwIDE0LjEzNCAxNC4xMzQgMCAwMS0zLjY3OSA2LjQ1MiAxNC4xNTUgMTQuMTU1IDAgMDEtNC40NSAzLjAwMWMtLjY1LjI4LTEuMzE4LjUwNS0yLjAwMi42NzhhLjUwMi41MDIgMCAwMDAgLjk3NWMuNjg0LjE3MiAxLjM1LjM5NyAyLjAwMi42NzdhMTQuMTQ3IDE0LjE0NyAwIDAxNC40NSAzLjAwMSAxNC4xMTIgMTQuMTEyIDAgMDEzLjY3OSA2LjQ1My41MDIuNTAyIDAgMDAuOTc1IDBjLjE3Mi0uNjg1LjM5Ny0xLjM1MS42NzctMi4wMDNhMTQuMTQ1IDE0LjE0NSAwIDAxMy4wMDEtNC40NSAxNC4xMTMgMTQuMTEzIDAgMDE2LjQ1My0zLjY3OC41MDMuNTAzIDAgMDAwLS45NzUgMTMuMjQ1IDEzLjI0NSAwIDAxLTIuMDAzLS42Nzh6IiBmaWxsPSIjMzE4NkZGIj48L3BhdGg+PHBhdGggZD0iTTIwLjYxNiAxMC44MzVhMTQuMTQ3IDE0LjE0NyAwIDAxLTQuNDUtMy4wMDEgMTQuMTExIDE0LjExMSAwIDAxLTMuNjc4LTYuNDUyLjUwMy41MDMgMCAwMC0uOTc1IDAgMTQuMTM0IDE0LjEzNCAwIDAxLTMuNjc5IDYuNDUyIDE0LjE1NSAxNC4xNTUgMCAwMS00LjQ1IDMuMDAxYy0uNjUuMjgtMS4zMTguNTA1LTIuMDAyLjY3OGEuNTAyLjUwMiAwIDAwMCAuOTc1Yy42ODQuMTcyIDEuMzUuMzk3IDIuMDAyLjY3N2ExNC4xNDcgMTQuMTQ3IDAgMDE0LjQ1IDMuMDAxIDE0LjExMiAxNC4xMTIgMCAwMTMuNjc5IDYuNDUzLjUwMi41MDIgMCAwMC45NzUgMGMuMTcyLS42ODUuMzk3LTEuMzUxLjY3Ny0yLjAwM2ExNC4xNDUgMTQuMTQ1IDAgMDEzLjAwMS00LjQ1IDE0LjExMyAxNC4xMTMgMCAwMTYuNDUzLTMuNjc4LjUwMy41MDMgMCAwMDAtLjk3NSAxMy4yNDUgMTMuMjQ1IDAgMDEtMi4wMDMtLjY3OHoiIGZpbGw9InVybCgjbG9iZS1pY29ucy1nZW1pbmktMC1fUl8wXykiPjwvcGF0aD48cGF0aCBkPSJNMjAuNjE2IDEwLjgzNWExNC4xNDcgMTQuMTQ3IDAgMDEtNC40NS0zLjAwMSAxNC4xMTEgMTQuMTExIDAgMDEtMy42NzgtNi40NTIuNTAzLjUwMyAwIDAwLS45NzUgMCAxNC4xMzQgMTQuMTM0IDAgMDEtMy42NzkgNi40NTIgMTQuMTU1IDE0LjE1NSAwIDAxLTQuNDUgMy4wMDFjLS42NS4yOC0xLjMxOC41MDUtMi4wMDIuNjc4YS41MDIuNTAyIDAgMDAwIC45NzVjLjY4NC4xNzIgMS4zNS4zOTcgMi4wMDIuNjc3YTE0LjE0NyAxNC4xNDcgMCAwMTQuNDUgMy4wMDEgMTQuMTEyIDE0LjExMiAwIDAxMy42NzkgNi40NTMuNTAyLjUwMiAwIDAwLjk3NSAwYy4xNzItLjY4NS4zOTctMS4zNTEuNjc3LTIuMDAzYTE0LjE0NSAxNC4xNDUgMCAwMTMuMDAxLTQuNDUgMTQuMTEzIDE0LjExMyAwIDAxNi40NTMtMy42NzguNTAzLjUwMyAwIDAwMC0uOTc1IDEzLjI0NSAxMy4yNDUgMCAwMS0yLjAwMy0uNjc4eiIgZmlsbD0idXJsKCNsb2JlLWljb25zLWdlbWluaS0xLV9SXzBfKSI+PC9wYXRoPjxwYXRoIGQ9Ik0yMC42MTYgMTAuODM1YTE0LjE0NyAxNC4xNDcgMCAwMS00LjQ1LTMuMDAxIDE0LjExMSAxNC4xMTEgMCAwMS0zLjY3OC02LjQ1Mi41MDMuNTAzIDAgMDAtLjk3NSAwIDE0LjEzNCAxNC4xMzQgMCAwMS0zLjY3OSA2LjQ1MiAxNC4xNTUgMTQuMTU1IDAgMDEtNC40NSAzLjAwMWMtLjY1LjI4LTEuMzE4LjUwNS0yLjAwMi42NzhhLjUwMi41MDIgMCAwMDAgLjk3NWMuNjg0LjE3MiAxLjM1LjM5NyAyLjAwMi42NzdhMTQuMTQ3IDE0LjE0NyAwIDAxNC40NSAzLjAwMSAxNC4xMTIgMTQuMTEyIDAgMDEzLjY3OSA2LjQ1My41MDIuNTAyIDAgMDAuOTc1IDBjLjE3Mi0uNjg1LjM5Ny0xLjM1MS42NzctMi4wMDNhMTQuMTQ1IDE0LjE0NSAwIDAxMy4wMDEtNC40NSAxNC4xMTMgMTQuMTEzIDAgMDE2LjQ1My0zLjY3OC41MDMuNTAzIDAgMDAwLS45NzUgMTMuMjQ1IDEzLjI0NSAwIDAxLTIuMDAzLS42Nzh6IiBmaWxsPSJ1cmwoI2xvYmUtaWNvbnMtZ2VtaW5pLTItX1JfMF8pIj48L3BhdGg+PGRlZnM+PGxpbmVhckdyYWRpZW50IGdyYWRpZW50VW5pdHM9InVzZXJTcGFjZU9uVXNlIiBpZD0ibG9iZS1pY29ucy1nZW1pbmktMC1fUl8wXyIgeDE9IjciIHgyPSIxMSIgeTE9IjE1LjUiIHkyPSIxMiI+PHN0b3Agc3RvcC1jb2xvcj0iIzA4Qjk2MiI+PC9zdG9wPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iIzA4Qjk2MiIgc3RvcC1vcGFjaXR5PSIwIj48L3N0b3A+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJsb2JlLWljb25zLWdlbWluaS0xLV9SXzBfIiB4MT0iOCIgeDI9IjExLjUiIHkxPSI1LjUiIHkyPSIxMSI+PHN0b3Agc3RvcC1jb2xvcj0iI0Y5NDU0MyI+PC9zdG9wPjxzdG9wIG9mZnNldD0iMSIgc3RvcC1jb2xvcj0iI0Y5NDU0MyIgc3RvcC1vcGFjaXR5PSIwIj48L3N0b3A+PC9saW5lYXJHcmFkaWVudD48bGluZWFyR3JhZGllbnQgZ3JhZGllbnRVbml0cz0idXNlclNwYWNlT25Vc2UiIGlkPSJsb2JlLWljb25zLWdlbWluaS0yLV9SXzBfIiB4MT0iMy41IiB4Mj0iMTcuNSIgeTE9IjEzLjUiIHkyPSIxMiI+PHN0b3Agc3RvcC1jb2xvcj0iI0ZBQkMxMiI+PC9zdG9wPjxzdG9wIG9mZnNldD0iLjQ2IiBzdG9wLWNvbG9yPSIjRkFCQzEyIiBzdG9wLW9wYWNpdHk9IjAiPjwvc3RvcD48L2xpbmVhckdyYWRpZW50PjwvZGVmcz48L3N2Zz4="},"GPT":{"color":"data:image/svg+xml;base64,PHN2ZyBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtcnVsZT0iZXZlbm9kZCIgaGVpZ2h0PSI0OCIgc3R5bGU9ImZsZXg6bm9uZTtsaW5lLWhlaWdodDoxIiB2aWV3Qm94PSIwIDAgMjQgMjQiIHdpZHRoPSI0OCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+T3BlbkFJPC90aXRsZT48cGF0aCBkPSJNOS4yMDUgOC42NTh2LTIuMjZjMC0uMTkuMDcyLS4zMzMuMjM4LS40MjhsNC41NDMtMi42MTZjLjYxOS0uMzU3IDEuMzU2LS41MjMgMi4xMTctLjUyMyAyLjg1NCAwIDQuNjYyIDIuMjEyIDQuNjYyIDQuNTY2IDAgLjE2NyAwIC4zNTctLjAyNC41NDdsLTQuNzEtMi43NTlhLjc5Ny43OTcgMCAwMC0uODU2IDBsLTUuOTcgMy40NzN6bTEwLjYwOSA4LjhWMTIuMDZjMC0uMzMzLS4xNDMtLjU3LS40MjktLjczN2wtNS45Ny0zLjQ3MyAxLjk1LTEuMTE4YS40MzMuNDMzIDAgMDEuNDc2IDBsNC41NDMgMi42MTdjMS4zMDkuNzYgMi4xODkgMi4zNzggMi4xODkgMy45NDggMCAxLjgwOC0xLjA3IDMuNDczLTIuNzYgNC4xNjN6TTcuODAyIDEyLjcwM2wtMS45NS0xLjE0MmMtLjE2Ny0uMDk1LS4yMzktLjIzOC0uMjM5LS40MjhWNS44OTljMC0yLjU0NSAxLjk1LTQuNDcyIDQuNTkxLTQuNDcyIDEgMCAxLjkyNy4zMzMgMi43MTIuOTI4TDguMjMgNS4wNjdjLS4yODUuMTY2LS40MjguNDA0LS40MjguNzM3djYuODk4ek0xMiAxNS4xMjhsLTIuNzk1LTEuNTd2LTMuMzNMMTIgOC42NThsMi43OTUgMS41N3YzLjMzTDEyIDE1LjEyOHptMS43OTYgNy4yM2MtMSAwLTEuOTI3LS4zMzItMi43MTItLjkyN2w0LjY4Ni0yLjcxMmMuMjg1LS4xNjYuNDI4LS40MDQuNDI4LS43Mzd2LTYuODk4bDEuOTc0IDEuMTQyYy4xNjcuMDk1LjIzOC4yMzguMjM4LjQyOHY1LjIzM2MwIDIuNTQ1LTEuOTc0IDQuNDcyLTQuNjE0IDQuNDcyem0tNS42MzctNS4zMDNsLTQuNTQ0LTIuNjE3Yy0xLjMwOC0uNzYxLTIuMTg4LTIuMzc4LTIuMTg4LTMuOTQ4QTQuNDgyIDQuNDgyIDAgMDE0LjIxIDYuMzI3djUuNDIzYzAgLjMzMy4xNDMuNTcxLjQyOC43MzhsNS45NDcgMy40NDktMS45NSAxLjExOGEuNDMyLjQzMiAwIDAxLS40NzYgMHptLS4yNjIgMy45Yy0yLjY4OCAwLTQuNjYyLTIuMDIxLTQuNjYyLTQuNTE5IDAtLjE5LjAyNC0uMzguMDQ3LS41N2w0LjY4NiAyLjcxYy4yODYuMTY3LjU3MS4xNjcuODU2IDBsNS45Ny0zLjQ0OHYyLjI2YzAgLjE5LS4wNy4zMzMtLjIzNy40MjhsLTQuNTQzIDIuNjE2Yy0uNjE5LjM1Ny0xLjM1Ni41MjMtMi4xMTcuNTIzem01Ljg5OSAyLjgzYTUuOTQ3IDUuOTQ3IDAgMDA1LjgyNy00Ljc1NkMyMi4yODcgMTguMzM5IDI0IDE1Ljg0IDI0IDEzLjI5NmMwLTEuNjY1LS43MTMtMy4yODItMS45OTgtNC40NDguMTE5LS41LjE5LS45OTkuMTktMS40OTggMC0zLjQwMS0yLjc1OS01Ljk0Ny01Ljk0Ni01Ljk0Ny0uNjQyIDAtMS4yNi4wOTUtMS44OC4zMUE1Ljk2MiA1Ljk2MiAwIDAwMTAuMjA1IDBhNS45NDcgNS45NDcgMCAwMC01LjgyNyA0Ljc1N0MxLjcxMyA1LjQ0NyAwIDcuOTQ1IDAgMTAuNDljMCAxLjY2Ni43MTMgMy4yODMgMS45OTggNC40NDgtLjExOS41LS4xOSAxLS4xOSAxLjQ5OSAwIDMuNDAxIDIuNzU5IDUuOTQ2IDUuOTQ2IDUuOTQ2LjY0MiAwIDEuMjYtLjA5NSAxLjg4LS4zMDlhNS45NiA1Ljk2IDAgMDA0LjE2MiAxLjcxM3oiPjwvcGF0aD48L3N2Zz4="},"Claude":{"color":"data:image/svg+xml;base64,PHN2ZyBoZWlnaHQ9IjQ4IiBzdHlsZT0iZmxleDpub25lO2xpbmUtaGVpZ2h0OjEiIHZpZXdCb3g9IjAgMCAyNCAyNCIgd2lkdGg9IjQ4IiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjx0aXRsZT5DbGF1ZGU8L3RpdGxlPjxwYXRoIGQ9Ik00LjcwOSAxNS45NTVsNC43Mi0yLjY0Ny4wOC0uMjMtLjA4LS4xMjhIOS4ybC0uNzktLjA0OC0yLjY5OC0uMDczLTIuMzM5LS4wOTctMi4yNjYtLjEyMi0uNTcxLS4xMjFMMCAxMS43ODRsLjA1NS0uMzUyLjQ4LS4zMjEuNjg2LjA2IDEuNTIuMTAzIDIuMjc4LjE1OCAxLjY1Mi4wOTcgMi40NDkuMjU1aC4zODlsLjA1NS0uMTU3LS4xMzQtLjA5OC0uMTAzLS4wOTctMi4zNTgtMS41OTYtMi41NTItMS42ODgtMS4zMzYtLjk3Mi0uNzI0LS40OTEtLjM2NC0uNDYyLS4xNTgtMS4wMDguNjU2LS43MjIuODgxLjA2LjIyNS4wNjEuODkzLjY4NiAxLjkwOCAxLjQ3NiAyLjQ5MSAxLjgzMy4zNjUuMzA0LjE0NS0uMTAzLjAxOS0uMDczLS4xNjQtLjI3NC0xLjM1NS0yLjQ0Ni0xLjQ0Ni0yLjQ5LS42NDQtMS4wMzItLjE3LS42MTlhMi45NyAyLjk3IDAgMDEtLjEwNC0uNzI5TDYuMjgzLjEzNCA2LjY5NiAwbC45OTYuMTM0LjQyLjM2NC42MiAxLjQxNCAxLjAwMiAyLjIyOSAxLjU1NSAzLjAzLjQ1Ni44OTguMjQzLjgzMi4wOTEuMjU1aC4xNThWOS4wMWwuMTI4LTEuNzA2LjIzNy0yLjA5NS4yMy0yLjY5NS4wOC0uNzYuMzc2LS45MS43NDctLjQ5Mi41ODQuMjguNDguNjg1LS4wNjcuNDQ0LS4yODYgMS44NTEtLjU1OSAyLjkwMy0uMzY0IDEuOTQyaC4yMTJsLjI0My0uMjQyLjk4NS0xLjMwNiAxLjY1Mi0yLjA2NC43My0uODIuODUtLjkwNC41NDctLjQzMWgxLjAzM2wuNzYgMS4xMjktLjM0IDEuMTY2LTEuMDY0IDEuMzQ3LS44ODEgMS4xNDItMS4yNjQgMS43LS43OSAxLjM2LjA3My4xMS4xODgtLjAyIDIuODU2LS42MDYgMS41NDMtLjI4IDEuODQxLS4zMTUuODMzLjM4OC4wOTEuMzk1LS4zMjguODA3LTEuOTY5LjQ4Ni0yLjMwOS40NjItMy40MzkuODEzLS4wNDIuMDMuMDQ5LjA2MSAxLjU0OS4xNDYuNjYyLjAzNmgxLjYyMmwzLjAyLjIyNS43OS41MjIuNDc0LjYzOC0uMDc5LjQ4NS0xLjIxNS42Mi0xLjY0LS4zODktMy44MjktLjkxLTEuMzEyLS4zMjloLS4xODJ2LjExbDEuMDkzIDEuMDY4IDIuMDA2IDEuODEgMi41MDkgMi4zMy4xMjcuNTc4LS4zMjIuNDU1LS4zNC0uMDQ5LTIuMjA1LTEuNjU3LS44NTEtLjc0Ny0xLjkyNi0xLjYyaC0uMTI4di4xN2wuNDQ0LjY0OSAyLjM0NSAzLjUyMS4xMjIgMS4wOC0uMTcuMzUzLS42MDguMjEzLS42NjgtLjEyMi0xLjM3NC0xLjkyNS0xLjQxNS0yLjE2Ny0xLjE0My0xLjk0My0uMTQuMDgtLjY3NCA3LjI1NC0uMzE2LjM3LS43MjkuMjgtLjYwNy0uNDYxLS4zMjItLjc0Ny4zMjItMS40NzYuMzg5LTEuOTI0LjMxNS0xLjUzLjI4Ni0xLjkuMTctLjYzMi0uMDEyLS4wNDItLjE0LjAxOC0xLjQzNCAxLjk2Ny0yLjE4IDIuOTQ1LTEuNzI2IDEuODQ1LS40MTQuMTY0LS43MTctLjM3LjA2Ny0uNjYyLjQwMS0uNTg5IDIuMzg4LTMuMDM2IDEuNDQtMS44ODIuOTMtMS4wODYtLjAwNi0uMTU4aC0uMDU1TDQuMTMyIDE4LjU2bC0xLjEzLjE0Ni0uNDg3LS40NTYuMDYxLS43NDYuMjMxLS4yNDMgMS45MDgtMS4zMTItLjAwNi4wMDZ6IiBmaWxsPSIjRDk3NzU3IiBmaWxsLXJ1bGU9Im5vbnplcm8iPjwvcGF0aD48L3N2Zz4="},"DeepSeek":{"color":"data:image/svg+xml;base64,PHN2ZyBoZWlnaHQ9IjQ4IiBzdHlsZT0iZmxleDpub25lO2xpbmUtaGVpZ2h0OjEiIHZpZXdCb3g9IjAgMCAyNCAyNCIgd2lkdGg9IjQ4IiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjx0aXRsZT5EZWVwU2VlazwvdGl0bGU+PHBhdGggZD0iTTIzLjc0OCA0LjQ4MmMtLjI1NC0uMTI0LS4zNjQuMTEzLS41MTIuMjM0LS4wNTEuMDM5LS4wOTQuMDktLjEzNy4xMzYtLjM3Mi4zOTctLjgwNi42NTctMS4zNzMuNjI2LS44MjktLjA0Ni0xLjUzNy4yMTQtMi4xNjMuODQ4LS4xMzMtLjc4Mi0uNTc1LTEuMjQ4LTEuMjQ3LTEuNTQ4LS4zNTItLjE1Ni0uNzA4LS4zMTEtLjk1NS0uNjUtLjE3Mi0uMjQxLS4yMTktLjUxLS4zMDUtLjc3NC0uMDU1LS4xNi0uMTEtLjMyMy0uMjkzLS4zNS0uMi0uMDMxLS4yNzguMTM2LS4zNTYuMjc2LS4zMTMuNTcyLS40MzQgMS4yMDItLjQyMiAxLjg0LjAyNyAxLjQzNi42MzMgMi41OCAxLjgzOCAzLjM5My4xMzcuMDkzLjE3Mi4xODcuMTI5LjMyMy0uMDgyLjI4LS4xOC41NTItLjI2Ni44MzMtLjA1NS4xNzktLjEzNy4yMTctLjMyOS4xNGE1LjUyNiA1LjUyNiAwIDAxLTEuNzM2LTEuMThjLS44NTctLjgyOC0xLjYzMS0xLjc0Mi0yLjU5Ny0yLjQ1OGExMS4zNjUgMTEuMzY1IDAgMDAtLjY4OS0uNDcxYy0uOTg1LS45NTcuMTMtMS43NDMuMzg4LTEuODM2LjI3LS4wOTguMDkzLS40MzItLjc3OS0uNDI4LS44NzIuMDA0LTEuNjcuMjk1LTIuNjg3LjY4NGEzLjA1NSAzLjA1NSAwIDAxLS40NjUuMTM3IDkuNTk3IDkuNTk3IDAgMDAtMi44ODMtLjEwMmMtMS44ODUuMjEtMy4zOSAxLjEwMi00LjQ5NyAyLjYyM0MuMDgyIDguNjA2LS4yMzEgMTAuNjg0LjE1MiAxMi44NWMuNDAzIDIuMjg0IDEuNTY5IDQuMTc1IDMuMzYgNS42NTMgMS44NTggMS41MzMgMy45OTcgMi4yODQgNi40MzggMi4xNCAxLjQ4Mi0uMDg1IDMuMTMzLS4yODQgNC45OTQtMS44Ni40Ny4yMzQuOTYyLjMyNyAxLjc4LjM5Ny42My4wNTkgMS4yMzYtLjAzIDEuNzA1LS4xMjguNzM1LS4xNTYuNjg0LS44MzcuNDE5LS45NjEtMi4xNTUtMS4wMDQtMS42ODItLjU5NS0yLjExMy0uOTI2IDEuMDk2LTEuMjk2IDIuNzQ2LTIuNjQyIDMuMzkyLTcuMDAzLjA1LS4zNDcuMDA3LS41NjUgMC0uODQ1LS4wMDQtLjE3LjAzNS0uMjM3LjIzLS4yNTZhNC4xNzMgNC4xNzMgMCAwMDEuNTQ1LS40NzVjMS4zOTYtLjc2MyAxLjk2LTIuMDE1IDIuMDkzLTMuNTE3LjAyLS4yMy0uMDA0LS40NjctLjI0Ny0uNTg4ek0xMS41ODEgMThjLTIuMDg5LTEuNjQyLTMuMTAyLTIuMTgzLTMuNTItMi4xNi0uMzkyLjAyNC0uMzIxLjQ3MS0uMjM1Ljc2My4wOS4yODguMjA3LjQ4Ni4zNzEuNzM5LjExNC4xNjcuMTkyLjQxNi0uMTEzLjYwMy0uNjczLjQxNi0xLjg0Mi0uMTQtMS44OTctLjE2Ny0xLjM2MS0uODAyLTIuNS0xLjg2LTMuMzAxLTMuMzA3LS43NzQtMS4zOTMtMS4yMjQtMi44ODctMS4yOTgtNC40ODItLjAyLS4zODYuMDkzLS41MjIuNDc3LS41OTJhNC42OTYgNC42OTYgMCAwMTEuNTI5LS4wMzljMi4xMzIuMzEyIDMuOTQ2IDEuMjY1IDUuNDY4IDIuNzc0Ljg2OC44NiAxLjUyNSAxLjg4NyAyLjIwMiAyLjg5MS43MiAxLjA2NiAxLjQ5NCAyLjA4MiAyLjQ4IDIuOTE0LjM0OC4yOTIuNjI1LjUxNC44OTEuNjc3LS44MDIuMDktMi4xNC4xMS0zLjA1NC0uNjE0em0xLTYuNDRhLjMwNi4zMDYgMCAwMS40MTUtLjI4Ny4zMDIuMzAyIDAgMDEuMi4yODguMzA2LjMwNiAwIDAxLS4zMS4zMDcuMzAzLjMwMyAwIDAxLS4zMDQtLjMwOHptMy4xMSAxLjU5NmMtLjIuMDgxLS4zOTkuMTUxLS41OS4xNmExLjI0NSAxLjI0NSAwIDAxLS43OTgtLjI1NGMtLjI3NC0uMjMtLjQ3LS4zNTgtLjU1Mi0uNzU4YTEuNzMgMS43MyAwIDAxLjAxNi0uNTg4Yy4wNy0uMzI3LS4wMDgtLjUzNy0uMjM5LS43MjctLjE4Ny0uMTU2LS40MjYtLjE5OS0uNjg4LS4xOTlhLjU1OS41NTkgMCAwMS0uMjU0LS4wNzhjLS4xMS0uMDU0LS4yLS4xOS0uMTE0LS4zNTguMDI4LS4wNTQuMTYtLjE4Ni4xOTItLjIxLjM1Ni0uMjAyLjc2Ny0uMTM2IDEuMTQ2LjAxNi4zNTIuMTQ0LjYxOC40MDggMS4wMDEuNzgyLjM5MS40NTEuNDYyLjU3Ni42ODUuOTE0LjE3Ni4yNjUuMzM2LjUzNy40NDUuODQ4LjA2Ny4xOTUtLjAxOS4zNTQtLjI1LjQ1MnoiIGZpbGw9IiM0RDZCRkUiPjwvcGF0aD48L3N2Zz4="},"Qwen":{"color":"data:image/svg+xml;base64,PHN2ZyBoZWlnaHQ9IjQ4IiBzdHlsZT0iZmxleDpub25lO2xpbmUtaGVpZ2h0OjEiIHZpZXdCb3g9IjAgMCAyNCAyNCIgd2lkdGg9IjQ4IiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjx0aXRsZT5Rd2VuPC90aXRsZT48cGF0aCBkPSJNMTkuNzEzIDIuODI1aC01LjkwN2MwLS4yNTEtLjA2Ni0uNTAzLS4xOTYtLjcyOEwxMi44MTkuNzI4QTEuNDYgMS40NiAwIDAgMCAxMS41NTkgMGgtMS41OGMtLjUyIDAtMSAuMjc1LTEuMjYuNzI4bC0yLjQyIDQuMTlhMS40NSAxLjQ1IDAgMCAwIDAgMS40NTNsLjc5MSAxLjM3Yy4yNi40NDguNzQuNzI3IDEuMjYuNzI3aDExLjM2Yy41MiAwIDEtLjI3NSAxLjI2LS43MjhsLjc5LTEuMzdhMS40NSAxLjQ1IDAgMCAwIDAtMS40NTFsLS43OS0xLjM3YTEuNDYgMS40NiAwIDAgMC0xLjI2LS43Mjh6TS4xOTUgOS45MDVsMi45NTEgNS4xMTVhMS40NiAxLjQ2IDAgMCAwLS41MzEuNTMxbC0uNzkxIDEuMzdhMS40NSAxLjQ1IDAgMCAwIDAgMS40NTJsLjc5IDEuMzdjLjI2LjQ0OC43NC43MjcgMS4yNi43MjdoNC44NGMuNTIgMCAxLS4yNzUgMS4yNi0uNzI4bC43OS0xLjM3YTEuNDUgMS40NSAwIDAgMCAwLTEuNDUxTDUuMDg2IDcuMDgzYTEuNDYgMS40NiAwIDAgMC0xLjI2LS43MjhoLTEuNThjLS41MiAwLTEgLjI3Ni0xLjI2LjcyOGwtLjc5IDEuMzdhMS40NSAxLjQ1IDAgMCAwIDAgMS40NTJtMTUuODg4IDEzLjM2NyAyLjk1MS01LjExNWMuMjE3LjEyNS40NjkuMTk2LjcyOC4xOTZoMS41ODJjLjUyIDAgMS0uMjc1IDEuMjYtLjcyOGwuNzktMS4zN2ExLjQ1IDEuNDUgMCAwIDAgMC0xLjQ1MWwtMi40Mi00LjE5MWExLjQ2IDEuNDYgMCAwIDAtMS4yNTktLjcyOGgtMS41ODJjLS41MiAwLTEgLjI3Ni0xLjI1OS43MjhsLTUuNjc4IDkuODM4YTEuNDUgMS40NSAwIDAgMCAwIDEuNDUybC43OSAxLjM3Yy4yNi40NDguNzQuNzI3IDEuMjYuNzI3aDEuNTgyYy41MiAwIDEtLjI3NSAxLjI2LS43Mjh6IiBmaWxsPSIjMDgyZGZmIj48L3BhdGg+PC9zdmc+"},"GLM":{"color":"data:image/svg+xml;base64,PHN2ZyBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtcnVsZT0iZXZlbm9kZCIgaGVpZ2h0PSI0OCIgc3R5bGU9ImZsZXg6bm9uZTtsaW5lLWhlaWdodDoxIiB2aWV3Qm94PSIwIDAgMjQgMjQiIHdpZHRoPSI0OCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+Wi5haTwvdGl0bGU+PHBhdGggZD0iTTEyLjEwNSAyTDkuOTI3IDQuOTUzSC42NTNMMi44MyAyaDkuMjc2ek0yMy4yNTQgMTkuMDQ4TDIxLjA3OCAyMmgtOS4yNDJsMi4xNzQtMi45NTJoOS4yNDR6TTI0IDJMOS4yNjQgMjJIMEwxNC43MzYgMkgyNHoiPjwvcGF0aD48L3N2Zz4="},"MiniMax":{"color":"data:image/svg+xml;base64,PHN2ZyBoZWlnaHQ9IjQ4IiBzdHlsZT0iZmxleDpub25lO2xpbmUtaGVpZ2h0OjEiIHZpZXdCb3g9IjAgMCAyNCAyNCIgd2lkdGg9IjQ4IiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciPjx0aXRsZT5NaW5pbWF4PC90aXRsZT48ZGVmcz48bGluZWFyR3JhZGllbnQgaWQ9ImxvYmUtaWNvbnMtbWluaW1heC1fUl8wXyIgeDE9IjAlIiB4Mj0iMTAwLjE4MiUiIHkxPSI1MC4wNTclIiB5Mj0iNTAuMDU3JSI+PHN0b3Agb2Zmc2V0PSIwJSIgc3RvcC1jb2xvcj0iI0UyMTY3RSI+PC9zdG9wPjxzdG9wIG9mZnNldD0iMTAwJSIgc3RvcC1jb2xvcj0iI0ZFNjAzQyI+PC9zdG9wPjwvbGluZWFyR3JhZGllbnQ+PC9kZWZzPjxwYXRoIGQ9Ik0xNi4yNzggMmMxLjE1NiAwIDIuMDkzLjkyNyAyLjA5MyAyLjA3djEyLjUwMWEuNzQuNzQgMCAwMC43NDQuNzA5Ljc0Ljc0IDAgMDAuNzQzLS43MDlWOS4wOTlhMi4wNiAyLjA2IDAgMDEyLjA3MS0yLjA0OUEyLjA2IDIuMDYgMCAwMTI0IDkuMXY2LjU2MWEuNjQ5LjY0OSAwIDAxLS42NTIuNjQ1LjY0OS42NDkgMCAwMS0uNjUzLS42NDVWOS4xYS43NjIuNzYyIDAgMDAtLjc2Ni0uNzU4Ljc2Mi43NjIgMCAwMC0uNzY2Ljc1OHY3LjQ3MmEyLjAzNyAyLjAzNyAwIDAxLTIuMDQ4IDIuMDI2IDIuMDM3IDIuMDM3IDAgMDEtMi4wNDgtMi4wMjZ2LTEyLjVhLjc4NS43ODUgMCAwMC0uNzg4LS43NTMuNzg1Ljc4NSAwIDAwLS43ODkuNzUybC0uMDAxIDE1LjkwNEEyLjAzNyAyLjAzNyAwIDAxMTMuNDQxIDIyYTIuMDM3IDIuMDM3IDAgMDEtMi4wNDgtMi4wMjZWMTguMDRjMC0uMzU2LjI5Mi0uNjQ1LjY1Mi0uNjQ1LjM2IDAgLjY1Mi4yODkuNjUyLjY0NXYxLjkzNGMwIC4yNjMuMTQyLjUwNi4zNzIuNjM4LjIzLjEzMS41MTQuMTMxLjc0NCAwYS43MzQuNzM0IDAgMDAuMzcyLS42MzhWNC4wN2MwLTEuMTQzLjkzNy0yLjA3IDIuMDkzLTIuMDd6bS01LjY3NCAwYzEuMTU2IDAgMi4wOTMuOTI3IDIuMDkzIDIuMDd2MTEuNTIzYS42NDguNjQ4IDAgMDEtLjY1Mi42NDUuNjQ4LjY0OCAwIDAxLS42NTItLjY0NVY0LjA3YS43ODUuNzg1IDAgMDAtLjc4OS0uNzguNzg1Ljc4NSAwIDAwLS43ODkuNzh2MTQuMDEzYTIuMDYgMi4wNiAwIDAxLTIuMDcgMi4wNDggMi4wNiAyLjA2IDAgMDEtMi4wNzEtMi4wNDhWOS4xYS43NjIuNzYyIDAgMDAtLjc2Ni0uNzU4Ljc2Mi43NjIgMCAwMC0uNzY2Ljc1OHYzLjhhMi4wNiAyLjA2IDAgMDEtMi4wNzEgMi4wNDlBMi4wNiAyLjA2IDAgMDEwIDEyLjl2LTEuMzc4YzAtLjM1Ny4yOTItLjY0Ni42NTItLjY0Ni4zNiAwIC42NTMuMjkuNjUzLjY0NlYxMi45YzAgLjQxOC4zNDMuNzU3Ljc2Ni43NTdzLjc2Ni0uMzM5Ljc2Ni0uNzU3VjkuMDk5YTIuMDYgMi4wNiAwIDAxMi4wNy0yLjA0OCAyLjA2IDIuMDYgMCAwMTIuMDcxIDIuMDQ4djguOTg0YzAgLjQxOS4zNDMuNzU4Ljc2Ny43NTguNDIzIDAgLjc2Ni0uMzM5Ljc2Ni0uNzU4VjQuMDdjMC0xLjE0My45MzctMi4wNyAyLjA5My0yLjA3eiIgZmlsbD0idXJsKCNsb2JlLWljb25zLW1pbmltYXgtX1JfMF8pIiBmaWxsLXJ1bGU9Im5vbnplcm8iPjwvcGF0aD48L3N2Zz4="},"Grok":{"color":"data:image/svg+xml;base64,PHN2ZyBmaWxsPSJjdXJyZW50Q29sb3IiIGZpbGwtcnVsZT0iZXZlbm9kZCIgaGVpZ2h0PSI0OCIgc3R5bGU9ImZsZXg6bm9uZTtsaW5lLWhlaWdodDoxIiB2aWV3Qm94PSIwIDAgMjQgMjQiIHdpZHRoPSI0OCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48dGl0bGU+R3JvazwvdGl0bGU+PHBhdGggZD0iTTkuMjcgMTUuMjlsNy45NzgtNS44OTdjLjM5MS0uMjkuOTUtLjE3NyAxLjEzNy4yNzIuOTggMi4zNjkuNTQyIDUuMjE1LTEuNDEgNy4xNjktMS45NTEgMS45NTQtNC42NjcgMi4zODItNy4xNDkgMS40MDZsLTIuNzExIDEuMjU3YzMuODg5IDIuNjYxIDguNjExIDIuMDAzIDExLjU2Mi0uOTUzIDIuMzQxLTIuMzQ0IDMuMDY2LTUuNTM5IDIuMzg4LTguNDJsLjAwNi4wMDdjLS45ODMtNC4yMzIuMjQyLTUuOTI0IDIuNzUtOS4zODMuMDYtLjA4Mi4xMi0uMTY0LjE3OS0uMjQ4bC0zLjMwMSAzLjMwNXYtLjAxTDkuMjY3IDE1LjI5Mk03LjYyMyAxNi43MjNjLTIuNzkyLTIuNjctMi4zMS02LjgwMS4wNzEtOS4xODQgMS43NjEtMS43NjMgNC42NDctMi40ODMgNy4xNjYtMS40MjVsMi43MDUtMS4yNWE3LjgwOCA3LjgwOCAwIDAwLTEuODI5LTFBOC45NzUgOC45NzUgMCAwMDUuOTg0IDUuODNjLTIuNTMzIDIuNTM2LTMuMzMgNi40MzYtMS45NjIgOS43NjQgMS4wMjIgMi40ODctLjY1MyA0LjI0Ni0yLjM0IDYuMDIyLS41OTkuNjMtMS4xOTkgMS4yNTktMS42ODIgMS45MjVsNy42Mi02LjgxNSI+PC9wYXRoPjwvc3ZnPg=="}};

  const defs = [["Gemini", "nebula"], ["GPT", "gpt-vortex"], ["Claude", "claude-ember"], ["DeepSeek", "deep-shoal"], ["Qwen", "qwen-cloud"], ["GLM", "glm-obsidian"], ["MiniMax", "minimax-ruby"], ["Grok", "grok-eclipse"], ["\u5176\u4ed6\u6a21\u578b", "other-random"]];
  function familyOf(name) {
    const match = /gemini|gpt|codex|claude|deep[ -]?seek|qwen|glm|minimax|grok/i.exec(name);
    if (!match) return /openai/i.test(name) ? 'GPT' : name;
    const key = match[0].toLowerCase().replace(/[ -]/g,'');
    return key === 'codex' ? 'GPT' : defs.find(([id])=>id.toLowerCase()===key)[0];
  }
// All positions use the live renderer phases, including effort easing.
function clouds(s,c){
 if(!s.w||!s.h)return
 if(c.canvas.width!==s.can.width||c.canvas.height!==s.can.height){
  c.canvas.width=s.can.width;c.canvas.height=s.can.height
 }
 c.setTransform(s.d,0,0,s.d,0,0)
 const profile={
  Claude:['claudePhase',.14,'#f8d1aa','#e8a28c','#fff0dc','#fff6dd',.14],
  DeepSeek:['deepPhase',.17,'#b7d6ff','#aebaff','#e0f4ff','#efffff',-.19],
  Qwen:['qwenPhase',.16,'#c9ccff','#dfbcf7','#dce8ff','#dce8ff',.28],
  GLM:['glmPhase',.14,'#36373b','#202124','#5d5f64','#ffffff',-.12],
  Grok:['grokPhase',.13,'#222630','#101419','#343b46','#edf1ff',.21]
 }[s.family]||[
  ['otherPhase',.16,'#ead6aa','#dcc18a','#fff1d6','#fffae5',.12],
  ['otherPhase',.16,'#b5d2bf','#a2c2a8','#e6f2eb','#effff6',-.18],
  ['otherPhase',.12,'#ded8dd','#d6dce4','#f7f5f2','#ffffff',.23]
 ][s.otherStyle||0]
 const {family,w,h,visual}=s
 const gem=family==='Gemini', silver=family==='GPT'
 const phase=gem?s.geminiFlow:silver?s.gptMistPhase:family==='MiniMax'?s.miniPhase:s[profile[0]]
 const t=(phase||0)*(gem?.17:silver?.18:family==='MiniMax'?.13:profile[1])

 c.save()
 c.scale(w,h)
 function mist(x,y,rx,ry,angle,color,opacity){
  c.save()
  c.translate(x,y);c.scale(1,w/h);c.rotate(angle);c.scale(rx,ry*h/w)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  for(const u of [0,.18,.36,.54,.72,.9,1])
   g.addColorStop(u,color+Math.round(255*opacity*(1-u*u)**2).toString(16).padStart(2,'0'))
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 function drift(center,period,velocity){
  return center+velocity*t-period*Math.floor((center+velocity*t+(period-1)/2)/period)
 }
 if(gem){
  const tones=['#3186FF','#08B962','#FABC12','#F94543'].map((hex,i)=>{
   const a=.8-visual*.1+[0,.015,.03,0][i]
   return '#'+hex.slice(1).match(/../g).map(v=>Math.round(parseInt(v,16)*(1-a)+255*a).toString(16)).join('')
  })
  // A continuous closed spectrum. The returning blue blends through the peach.
  const g=c.createLinearGradient(0,0,1,0)
  tones.forEach((v,i)=>g.addColorStop(i/3,v))
  c.fillStyle=g;c.fillRect(0,0,1,1)
  for(let j=-2;j<=8;j++){
   const x=j*.34-(t%1.36);if(x<-.55||x>1.55)continue
   const i=(j+4)%4
   mist(x,.5+.42*Math.sin(t*4+i*2),.43,2.25,.16*Math.sin(i*2+t*3),tones[i],1)
   mist(x+.08,1.12,.32,1.28,-.2,tones[i],.92)
  }
 }else if(!silver&&family!=='MiniMax'){
  const [base,shade,light,glow,tilt]=profile.slice(2)
  c.fillStyle=base;c.fillRect(0,0,1,1)
  for(let i=0;i<3;i++){
   const y=.5+.5*Math.sin(5*t+i*2)
   mist(drift(i,3,1),y,.58,2.3,-tilt,shade,1)
   mist(drift(i+.49,3,1),1-y,.49,1.96,tilt,light,1)
   mist(drift(i+.57,3,1),y,.31,1.33,-tilt,glow,family==='GLM'||family==='Grok'?.16:.53)
   mist(drift(i+.87,3,.76),1.2,.41,1.5,tilt,light,.57)
  }
 }else{
  c.fillStyle=silver?'#92959b':'#6e253c';c.fillRect(0,0,1,1)
  for(let i=0;i<3;i++){
   const x=drift(.12+i,3,1)
   mist(x,1,.62,2.6,-.14,silver?'#85888e':'#461e2b',1)
   mist(drift(.61+i,3,1),.26+.4*Math.sin(5*t+i*2),.48,1.95,.13,silver?'#c8cacf':'#8c3445',1)
   mist(drift(.56+i,3,1),.1+.55*Math.sin(4*t+i*2),.36,1.09,-.15,silver?'#ffffff':'#ed7f70',silver?.22:.37)
   mist(drift(.9+i,3,.69),1.14,.38,1.1,.19,silver?'#c8cacf':'#ed7f70',.27)
  }
 }
 c.restore()
}

  return Object.freeze({
    pickerCSS:`
      .ag-licy-effort-slider[data-brand="Gemini"] :is(.ag-licy-effort-level,.ag-licy-effort-labels button[aria-current="true"]){background-image:linear-gradient(110deg,#3186ff 10%,#08b962 38%,#fabc12 62%,#f94543 88%)!important;background-clip:text!important;-webkit-text-fill-color:transparent;color:transparent!important}
      .ag-licy-effort-slider[data-brand="MiniMax"] :is(.ag-licy-effort-level,.ag-licy-effort-labels button[aria-current="true"]){background-image:linear-gradient(105deg,#e2167e 10%,#fe603c 90%)!important;background-clip:text!important;-webkit-text-fill-color:transparent;color:transparent!important}
      .ag-licy-effort-slider[data-brand="Qwen"] :is(.ag-licy-effort-level,.ag-licy-effort-labels button[aria-current="true"]){color:#082dff!important}
      .ag-licy-effort-slider[data-brand="Claude"] :is(.ag-licy-effort-level,.ag-licy-effort-labels button[aria-current="true"]){color:#d97757!important}
      .ag-licy-effort-slider[data-brand="DeepSeek"] :is(.ag-licy-effort-level,.ag-licy-effort-labels button[aria-current="true"]){color:#4d6bfe!important}

      .theme-dark .ag-licy-effort-slider[data-brand="Qwen"] :is(.ag-licy-effort-level,.ag-licy-effort-labels button[aria-current="true"]){color:color-mix(in srgb,#082dff 52%,white)!important}
      ${Object.entries(brandLogos).map(([brand,icon])=>`
        .ag-br-mp-row[aria-selected="true"]:has(>.ag-licy-cloud[data-brand="${brand}"]) .ag-br-mp-row-left{--licy-mark:url("${icon.color}")}
        .ag-br-mp-row[aria-selected="true"]:has(>.ag-licy-cloud[data-brand="${brand}"]) .ag-br-mp-row-left::before{content:"";width:15px;height:15px;flex:none;background:var(--licy-mark) center/contain no-repeat;filter:${['GLM','Grok'].includes(brand)?'invert(1)':brand==='MiniMax'?'drop-shadow(0 0 1px white)':'none'}}
        .ag-br-mp-row[aria-selected="true"]:has(>.ag-licy-cloud[data-brand="${brand}"]) .ag-br-mp-row-left>:is(.ag-br-mp-icon,.ag-licy-brand-svg){display:none!important}
      `).join('')}

      html[data-ag-theme-id="borealis"] .ag-br-mp-portal{width:328px;gap:0!important;border-radius:18px;border:1px solid color-mix(in srgb,var(--b-i1) 9%,transparent);box-shadow:0 12px 38px -12px #20140d40,0 3px 9px #20140d12}
      html[data-ag-theme-id="borealis"] .ag-br-mp-portal :is(.ag-br-mp-sheet-top,.ag-br-mp-sheet-bot){box-shadow:none!important;background:var(--b-sf)!important}
      html[data-ag-theme-id="borealis"] .ag-br-mp-portal .ag-br-mp-sheet-top{min-height:0!important;max-height:min(364px,calc(100vh - 170px));border-radius:17px 17px 0 0!important;padding:9px 9px 7px;gap:2px;overflow-y:hidden!important;scrollbar-width:none!important;scrollbar-gutter:auto!important}
      html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_) .ag-br-mp-sheet-top::-webkit-scrollbar{display:none!important;width:0!important;height:0!important;background:transparent!important}
      html[data-ag-theme-id="borealis"]:not(#_):not(#_):not(#_) .ag-br-mp-sheet-top::-webkit-scrollbar-thumb{display:none!important;background:transparent!important;opacity:0!important}
      html[data-ag-theme-id="borealis"] .ag-br-mp-sheet-top [data-testid="overlay-scrollbar"]{display:none!important}
      html[data-ag-theme-id="borealis"] .ag-br-mp-portal .ag-br-mp-sheet-bot{border-top:1px solid color-mix(in srgb,var(--b-i1) 9%,transparent)!important;border-radius:0 0 17px 17px!important;padding:9px 19px 8px}
      html[data-ag-theme-id="borealis"] .ag-br-mp-sheet-top>.ag-licy-mp-tabs{margin:0 0 7px;padding:2px 0 6px;gap:2px;background:var(--b-sf)!important;box-shadow:none!important;border-radius:0;border-bottom:1px solid color-mix(in srgb,var(--b-i1) 9%,transparent)}
      html[data-ag-theme-id="borealis"] .ag-br-mp-sheet-top>.ag-licy-mp-tabs .ag-licy-mp-tab{border-radius:7px;padding:7px 3px;font-size:11px;font-weight:560;background:transparent!important;box-shadow:none!important;color:var(--b-i2)!important}
      html[data-ag-theme-id="borealis"] .ag-br-mp-sheet-top>.ag-licy-mp-tabs .ag-licy-mp-tab[data-active="1"]{color:var(--b-i1)!important;background:color-mix(in srgb,var(--b-ac,#c85f36) 15%,var(--b-sf))!important;box-shadow:inset 0 -2px var(--b-ac,#c85f36)!important}
      html[data-ag-theme-id="borealis"] .ag-br-mp-sheet-top .ag-br-mp-row{height:37px;min-height:37px;border-radius:9px;padding:0 9px;font-size:12.5px;flex-shrink:0}
      html[data-ag-theme-id="borealis"] .ag-br-mp-sheet-top .ag-br-mp-row[aria-selected="true"]{background:color-mix(in srgb,var(--b-ac,#c85f36) 11%,var(--b-sf))!important;color:var(--b-i1)!important;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--b-ac,#c85f36) 27%,transparent)}
      html[data-ag-theme-id="borealis"] .ag-br-mp-sheet-top .ag-br-mp-row[aria-selected="true"] .ag-br-mp-check{color:var(--b-ac,#c85f36)}
      html[data-ag-theme-id="borealis"] .ag-br-mp-sheet-top>.ag-br-mp-mercury{opacity:0!important}
      html[data-ag-theme-id="borealis"] .ag-br-mp-pool-head{padding-inline:8px;min-height:23px}
      .ag-br-mp-sheet-bot[data-licy-dial="1"]>.ag-br-mp-effort-head{display:none}
      .ag-br-mp-effort-stage[data-licy-slider="1"]{height:auto!important;min-height:0}
      .ag-br-mp-effort-stage[data-licy-slider="1"]>:is(.ag-br-mp-effort-connected,.ag-br-mp-effort-locked-overlay){display:none!important}
      .ag-licy-effort-slider{--eff-ac:#c85f36;--eff-fill:0%;display:flex;flex-direction:column;gap:5px;color:var(--b-i2);width:100%}
      .ag-licy-effort-slider[hidden]{display:none!important}
      .ag-licy-effort-head{display:grid;grid-template-columns:auto 1fr;gap:6px;text-align:left;align-items:center;min-height:17px;padding-bottom:2px}
      .ag-licy-effort-level{font-size:12px;line-height:1.2;font-weight:750;letter-spacing:.015em;color:var(--eff-ac);transition:color .2s}
      .ag-licy-effort-model{display:none;max-width:100%;font-size:11px;font-weight:540;line-height:1.5;color:var(--b-i2);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .ag-licy-effort-rail{height:26px;position:relative;isolation:isolate;background:transparent}
      .ag-licy-effort-rail:focus-within{outline:2px solid var(--eff-ac);outline-offset:3px}
      .ag-licy-effort-slider[hidden]{display:none!important}
      .ag-licy-effort-rail canvas{display:block;position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
      .ag-licy-effort-axis{position:absolute;inset:0 15px;pointer-events:none}
      .ag-licy-effort-ticks{display:none}
      [data-rail="nebula"] .ag-licy-effort-rail{border-radius:99px;background:#e9e6e1;box-shadow:inset 0 1px 3px #00000012}
      .theme-dark [data-rail="nebula"] .ag-licy-effort-rail{background:#13141b}
      [data-rail="nebula"] .ag-licy-effort-ticks{display:block}
      .ag-licy-effort-tick{position:absolute;top:50%;width:3px;height:3px;border-radius:50%;background:#9b9691;opacity:.6;transform:translate(-50%,-50%)}
      .ag-licy-effort-tick[data-filled="1"]{background:color-mix(in srgb,var(--eff-ac) 42%,transparent);opacity:.65}
      .ag-licy-effort-thumb-anchor{position:absolute;inset:0 auto 0 var(--pos,var(--eff-fill));width:0;pointer-events:none}
      .ag-licy-effort-thumb{position:absolute;top:50%;left:0;box-sizing:border-box;width:18px;height:18px;border-radius:50%;transform:translate(-50%,-50%);background:linear-gradient(155deg,#fff,#f7f3ed);border:1px solid var(--eff-ac);box-shadow:0 2px 8px #140e233e;transition:scale .18s}
      [data-rail="silver"] .ag-licy-effort-thumb{width:18px;height:18px;background:linear-gradient(155deg,#fff,#ededee);border-color:#a5a5a6;box-shadow:0 2px 7px #0002}
      .ag-licy-effort-slider[data-dragging="1"] .ag-licy-effort-thumb{scale:1.11}
      .ag-licy-effort-rail input{position:absolute;inset:0;margin:0;appearance:none;-webkit-appearance:none;width:100%;height:30px;opacity:0;cursor:grab;touch-action:none;z-index:3}
      .ag-licy-effort-rail input:active{cursor:grabbing}
      .ag-licy-effort-rail input::-webkit-slider-runnable-track{height:30px;background:transparent}
      .ag-licy-effort-rail input::-webkit-slider-thumb{appearance:none;width:30px;height:30px;background:transparent}
      .ag-licy-effort-labels{display:flex;justify-content:space-between;margin:2px 0 0;gap:3px}
      .ag-licy-effort-labels button{font:500 10px/1.2 var(--b-fn,inherit);background:none;border:0;color:var(--b-i2);padding:4px 2px 1px;cursor:pointer;white-space:nowrap;transition:color .18s,transform .25s}
      .ag-licy-effort-labels button[aria-current="true"]{font-weight:700;color:var(--eff-ac);transform:translateY(-1px)}
      .ag-licy-level-bars{display:inline-flex;align-items:flex-end;height:13px;gap:2px;flex:none}
      .ag-licy-level-bars i{width:3px;height:var(--bar-h);background:currentColor;border-radius:2px;opacity:.24;transition:opacity .2s,transform .28s cubic-bezier(.2,1.4,.4,1)}
      .ag-licy-level-bars i[data-on="1"]{opacity:1}
      .ag-licy-effort-head .ag-licy-level-bars{color:var(--eff-ac);justify-self:start;transform:scale(.94)}
      .ag-licy-effort-cap{display:inline-flex;align-items:center;gap:5px;border:1px solid color-mix(in srgb,var(--b-i2) 11%,transparent);padding:3px 6px;border-radius:6px;font:550 10px/1 var(--b-fn,inherit);white-space:nowrap;color:var(--b-i3);transition:background-color .2s,color .2s}
      .ag-br-mp-row:hover .ag-licy-effort-cap,.ag-br-mp-row[aria-selected="true"] .ag-licy-effort-cap{color:var(--b-ac,#c85f36);background:color-mix(in srgb,var(--b-ac,#c85f36) 9%,transparent)}
      .ag-br-mp-sheet-top .ag-br-mp-row .ag-br-mp-row-right{gap:4px}
      .ag-br-mp-sheet-top .ag-br-mp-row .ag-br-mp-check{width:0;flex-shrink:0;overflow:hidden}
      .ag-br-mp-sheet-top .ag-br-mp-row[aria-selected="true"] .ag-br-mp-check{width:14px}
      @media(prefers-reduced-motion:reduce){.ag-licy-effort-slider *,.ag-licy-effort-cap *{transition:none!important;animation:none!important}}
    
      .ag-licy-effort-info{font-size:12px;display:flex;align-items:center;gap:5px}
      .ag-br-mp-portal .ag-br-mp-row:has(>.ag-licy-cloud){position:relative;isolation:isolate;overflow:hidden;--ink:#161514}
      .ag-br-mp-portal .ag-br-mp-row:has(>.ag-licy-cloud[data-dark="true"]){--ink:white}
      .ag-br-mp-portal .ag-licy-cloud{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;border-radius:inherit;z-index:-1}
      .ag-br-mp-portal .ag-br-mp-row:has(>.ag-licy-cloud) :is(.ag-br-mp-row-name,.ag-br-mp-check,.ag-licy-effort-cap){color:var(--ink)!important}
      .ag-br-mp-portal .ag-br-mp-row:has(>.ag-licy-cloud) .ag-licy-effort-cap{background:color-mix(in srgb,var(--ink) 6%,transparent);border-color:color-mix(in srgb,var(--ink) 24%,transparent)}
      .ag-br-mp-portal .ag-br-mp-row:has(>.ag-licy-cloud[data-dark="true"]) :is(.ag-br-mp-icon,.ag-licy-brand-svg){filter:brightness(0) invert(1)!important}
`,
    familyOf,

    createRenderer({
      canvas,
      card,
      family = "generic",
      effort = 2,
      theme = "light",
      speed = 2.5,
      iconUrl,
      otherStyle,
      host = canvas,
    } = {}) {
      if (!(canvas instanceof HTMLCanvasElement))
        throw new TypeError("canvas must be an HTMLCanvasElement");
      const reduced = matchMedia("(prefers-reduced-motion: reduce)");
      const draw = globalThis.__agPrismBorealisPaint(reduced);
      const c = canvas.getContext("2d");
      if (!c) throw new Error("Canvas 2D unavailable");
      const background=card?.getContext("2d");
      const clampEffort = (n) =>
        Math.min(3, Math.max(0, Number(n) || 0));
      let setting = theme === "dark",
        rate = Math.max(0.25, Math.min(4, Number(speed) || 2.5)),
        disposed = false,
        request = 0,
        clock = 0,
        lastTime = performance.now(),
        stopped = false,
        generation = 0;
      const it = {
        c,
        e: host,
        can: canvas,
        w: 0,
        h: 0,
        d: 1,
        chosen: clampEffort(effort) / 3,
        visual: clampEffort(effort) / 3,
        burst: 0,
        last: 0,
        variant: 0,
      };
      function paint() {
        if (disposed) return;
        draw(it, clock, setting);
        if(background){
          clouds(it,background);
          const dark=String(['GLM','Grok','MiniMax'].includes(it.family));
          if(card.dataset.dark!==dark)card.dataset.dark=dark;
        }
      }
      function randomOther() {
        it.otherStyle =
          it.otherStyle === undefined
            ? Math.floor(Math.random() * 3)
            : (it.otherStyle + 1 + Math.floor(Math.random() * 2)) % 3;
      }
      function configure(name, url) {
        if (disposed) return;
        const changed = it.modelName !== name;
        it.modelName = name;
        const provider = defs.find((d) => d[0] === name) || defs.at(-1);
        it.family = provider[0];
        it.kind = provider[1];
        if (changed && it.family === defs.at(-1)[0]) {
          if(otherStyle !== undefined) it.otherStyle=otherStyle;
          else randomOther();
          otherStyle=undefined;
        }
        it.sprite = undefined;
        it.whiteGrok = undefined;
        it.whiteGLM = undefined;
        const id = ++generation;
        const asset = url ?? brandLogos[it.family]?.color;
        if (asset) {
          const im = new Image();
          im.onload = () => {
            if (disposed || generation !== id) return;
            const spr = document.createElement("canvas");
            spr.width = spr.height = 64;
            spr.getContext("2d").drawImage(im, 0, 0, 64, 64);
            it.sprite = spr;
            paint();
          };
          im.src = asset;
        }
        if (changed) {
          for (const key of Object.keys(it))
            if (key.endsWith("Clock")) it[key] = clock;
          it.geminiFlow = 0;
          it.lastRenderNow = performance.now();
        }
        paint();
      }
      function resize() {
        if (disposed) return;
        const w = canvas.clientWidth,
          h = canvas.clientHeight;
        if (!w || !h) return;
        it.d = Math.min(devicePixelRatio || 1, 2);
        it.w = w;
        it.h = h;
        canvas.width = Math.round(w * it.d);
        canvas.height = Math.round(h * it.d);
        paint();
      }
      function tick(now) {
        if (disposed || stopped || reduced.matches) return;
        const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
        lastTime = now;
        if (!document.hidden) {
          clock += dt * rate;
          paint();
        }

        request = requestAnimationFrame(tick);
      }
      configure(family, iconUrl);
      const observer = new ResizeObserver(resize);
      observer.observe(canvas);
      resize();
      function sync() {
        cancelAnimationFrame(request);
        if (disposed) return;
        lastTime = performance.now();
        if (stopped || reduced.matches) {
          it.visual = it.chosen;
          paint();
        } else request = requestAnimationFrame(tick);
      }
      reduced.addEventListener("change", sync);
      sync();
      return Object.freeze({
        get styleIndex(){return it.otherStyle;},
        setEffort(value) {
          it.chosen = clampEffort(value) / 3;
          if (stopped || reduced.matches) it.visual = it.chosen;
          paint();
        },
        setModel(name, options = {}) {
          configure(name, options.iconUrl);
        },
        setTheme(value) {
          setting = value === "dark";
          paint();
        },
        setSpeed(value) {
          rate = Math.max(0.25, Math.min(4, Number(value) || 2.5));
        },
        pause() {
          stopped = true;
          sync();
        },
        resume() {
          stopped = false;
          sync();
        },
        destroy() {
          if (disposed) return;
          disposed = true;
          reduced.removeEventListener("change", sync);
          generation++;
          cancelAnimationFrame(request);
          observer.disconnect();
          c.clearRect(0, 0, canvas.width, canvas.height);
        },
      });
    },
  });
})();
