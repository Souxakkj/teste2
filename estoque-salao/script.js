import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { getFirestore, collection, addDoc, getDocs, deleteDoc, doc, updateDoc, getDoc } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-firestore.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDiATEttyBGQmFVyYeTUrM3hkX8Ur1wzfQ",
  authDomain: "estoque-salao.firebaseapp.com",
  projectId: "estoque-salao",
  storageBucket: "estoque-salao.appspot.com",
  messagingSenderId: "90585098996",
  appId: "1:90585098996:web:8f1fa2ccbc97788c7f4ca1"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const produtosRef = collection(db, "produtos");

// LOGIN
window.login = async () => {
  const email = document.getElementById("email").value;
  const senha = document.getElementById("senha").value;
  try {
    await signInWithEmailAndPassword(auth, email, senha);
  } catch {
    alert("Erro no login");
  }
};

window.logout = async () => signOut(auth);

// CONTROLE
onAuthStateChanged(auth, user => {
  document.getElementById("login").style.display = user ? "none" : "block";
  document.getElementById("app").style.display = user ? "block" : "none";
  if (user) {
    listarProdutos();
    carregarProdutosConsumo();
    atualizarContadorFalta();
  }
});

// ABAS
window.mostrarAba = aba => {
  ["estoque","consumo","faltando"].forEach(id =>
    document.getElementById(id).style.display = "none"
  );
  document.getElementById(aba).style.display = "block";
  if (aba === "faltando") listarFaltantes();
};

// ESTOQUE
window.adicionar = async () => {
  await addDoc(produtosRef, {
    produto: produto.value,
    categoria: categoria.value,
    quantidade: Number(quantidade.value),
    minimo: Number(minimo.value),
    fornecedor: fornecedor.value,
    link: link.value
  });
  listarProdutos();
  carregarProdutosConsumo();
  atualizarContadorFalta();
};

async function listarProdutos() {
  tabela.innerHTML = "";
  const snap = await getDocs(produtosRef);
  snap.forEach(d => {
    const p = d.data();
    tabela.innerHTML += `
      <tr>
        <td>${p.produto}</td>
        <td>${p.quantidade}</td>
        <td>${p.minimo}</td>
        <td>${p.quantidade <= p.minimo ? "⚠️" : "✅"}</td>
        <td>
          <button onclick="editar('${d.id}',${p.quantidade})">✏️</button>
          <button onclick="excluir('${d.id}')">🗑️</button>
        </td>
      </tr>`;
  });
}

window.excluir = async id => {
  await deleteDoc(doc(db,"produtos",id));
  listarProdutos();
  carregarProdutosConsumo();
  atualizarContadorFalta();
};

window.editar = async (id,qtd) => {
  const nova = prompt("Nova quantidade:",qtd);
  if(nova){
    await updateDoc(doc(db,"produtos",id),{quantidade:Number(nova)});
    listarProdutos();
    carregarProdutosConsumo();
    atualizarContadorFalta();
  }
};

// CONSUMO
async function carregarProdutosConsumo(){
  produtoConsumo.innerHTML="";
  const snap=await getDocs(produtosRef);
  snap.forEach(d=>{
    const p=d.data();
    produtoConsumo.innerHTML+=`<option value="${d.id}">${p.produto} (${p.quantidade})</option>`;
  });
}

window.registrarConsumo = async ()=>{
  const ref=doc(db,"produtos",produtoConsumo.value);
  const snap=await getDoc(ref);
  const p=snap.data();
  const qtd=Number(qtdConsumo.value);
  if(p.quantidade<qtd)return alert("Estoque insuficiente");
  await updateDoc(ref,{quantidade:p.quantidade-qtd});
  listarProdutos();
  carregarProdutosConsumo();
  atualizarContadorFalta();
};

// FALTANDO
async function listarFaltantes(){
  tabelaFaltando.innerHTML="";
  const snap=await getDocs(produtosRef);
  snap.forEach(d=>{
    const p=d.data();
    if(p.quantidade<=p.minimo){
      tabelaFaltando.innerHTML+=`
        <tr>
          <td>${p.produto}</td>
          <td>${p.quantidade}</td>
          <td>${p.minimo}</td>
          <td>⚠️ Repor</td>
        </tr>`;
    }
  });
}

// CONTADOR
async function atualizarContadorFalta(){
  let total=0;
  const snap=await getDocs(produtosRef);
  snap.forEach(d=>{
    const p=d.data();
    if(p.quantidade<=p.minimo) total++;
  });
  contadorFalta.textContent=total;
}
