import re
with open('src/components/AdminDashboard.tsx', 'r') as f:
    content = f.read()

replacement = """const handleGoogleSheetsSync = async () => {
    setIsSyncingSheets(true);
    setSheetsSyncResult(null);

    const clientId = (import.meta as any).env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId || clientId === 'YOUR_GOOGLE_CLIENT_ID') {
      alert("Error: VITE_GOOGLE_CLIENT_ID is not configured in environment variables.");
      setIsSyncingSheets(false);
      return;
    }

    const startAuth = () => {
      try {
        const client = (window as any).google.accounts.oauth2.initTokenClient({
          client_id: clientId,
          scope: 'https://www.googleapis.com/auth/drive.file',
          callback: async (tokenResponse: any) => {
            if (tokenResponse.error !== undefined) {
              alert('OAuth Error: ' + tokenResponse.error);
              setIsSyncingSheets(false);
              return;
            }
            
            const accessToken = tokenResponse.access_token;
            
            const sampleRoyaltyRecords = [
              {
                id: 'TX-2026-001',
                bookTitle: 'Pengantar Pemrograman Python Modern',
                authorName: 'Dr. Ahmad Fauzi, M.Kom.',
                channel: 'shopee',
                quantity: 45,
                unitPrice: 85000,
                totalGrossSales: 3825000,
                royaltyPercentage: 15,
                authorRoyaltyAmount: 573750,
                status: 'paid',
                transactionDate: '2026-07-15',
                payoutNotes: 'Transfer BCA'
              }
            ];

            try {
              const res = await syncToGoogleSheets(accessToken, {
                royaltyRecords: sampleRoyaltyRecords,
                books,
                projects
              });

              if (res.success && res.spreadsheetUrl) {
                setSheetsSyncResult({
                  url: res.spreadsheetUrl,
                  msg: res.message
                });
              } else {
                setSheetsSyncResult({
                  url: '#',
                  msg: `Error: ${res.message}`
                });
              }
            } catch (err: any) {
              console.error(err);
              alert('Gagal menyambung ke Google Sheets: ' + err.message);
            } finally {
              setIsSyncingSheets(false);
            }
          },
        });
        client.requestAccessToken();
      } catch (err: any) {
        console.error(err);
        alert('Gagal memulai Google OAuth: ' + (err.message || 'Error. Pastikan script Google OAuth dimuat.'));
        setIsSyncingSheets(false);
      }
    };

    if (!(window as any).google) {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      script.onload = startAuth;
      script.onerror = () => {
        alert("Failed to load Google Identity Services.");
        setIsSyncingSheets(false);
      };
      document.body.appendChild(script);
    } else {
      startAuth();
    }
  };"""

pattern = re.compile(r'const handleGoogleSheetsSync = async \(\) => \{.*?\n  \};', re.DOTALL)
content = pattern.sub(replacement, content, count=1)

with open('src/components/AdminDashboard.tsx', 'w') as f:
    f.write(content)
