const PINATA_JWT = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySW5mb3JtYXRpb24iOnsiaWQiOiJmMWY5ZDViYS1lMmMxLTQ4NjYtYjJmMy02ZThhZjRlZWMzYmIiLCJlbWFpbCI6ImVtbWFudWVsZGV4dGVyMTIwOUBnbWFpbC5jb20iLCJlbWFpbF92ZXJpZmllZCI6dHJ1ZSwicGluX3BvbGljeSI6eyJyZWdpb25zIjpbeyJkZXNpcmVkUmVwbGljYXRpb25Db3VudCI6MSwiaWQiOiJGUkExIn0seyJkZXNpcmVkUmVwbGljYXRpb25Db3VudCI6MSwiaWQiOiJOWUMxIn1dLCJ2ZXJzaW9uIjoxfSwibWZhX2VuYWJsZWQiOmZhbHNlLCJzdGF0dXMiOiJBQ1RJVkUifSwiYXV0aGVudGljYXRpb25UeXBlIjoic2NvcGVkS2V5Iiwic2NvcGVkS2V5S2V5IjoiODYzNGY1ZDA1MzdjZTIwMmZiYzUiLCJzY29wZWRLZXlTZWNyZXQiOiIwZmMwZWU4MmE1MzE3OTZiZGVlMWE0NzRmZDVlNTJkYzE4NDIzMjkyYjk0OWFlOGM4YjZhN2M4MDgzMDdhMTM1IiwiZXhwIjoxNzk3NjEwNjAwfQ.XkMnifS9UV9E3eJv_R0nq-NNgs8zUcMekK78LIIIaLI";

export async function uploadFileToIPFS(file) {
  console.log(PINATA_JWT);
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch("https://api.pinata.cloud/pinning/pinFileToIPFS", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${PINATA_JWT}`,
    },
    body: formData,
  });

  if (!res.ok) throw new Error(`File upload failed: ${res.statusText}`);
  const data = await res.json();
  console.log(data);
  return `ipfs://${data.IpfsHash}`;
}


export async function uploadJSONToIPFS(json) {
  const res = await fetch("https://api.pinata.cloud/pinning/pinJSONToIPFS", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${PINATA_JWT}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(json),
  });

  if (!res.ok) throw new Error(`JSON upload failed: ${res.statusText}`);
  const data = await res.json();

  return `ipfs://${data.IpfsHash}`;
}