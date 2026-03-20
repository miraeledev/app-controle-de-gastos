import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, TextInput, Alert, FlatList } from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {

  // Estado que guarda a descrição do gasto
  const [descricao, setDescricao] = useState("");

  // Estado que guarda o valor do gasto
  const [valor, setValor] = useState("");

  // Estado que guarda a lista de gastos (arrya)
  const [lista, setLista] = useState([]);

  // Estado que guarda o total dos gastos
  const [total, setTotal] = useState(0);

  // Esse useEffect executa sempre que alista mudar
  // ou seja, sempre que adicionar ou remover algo
  useEffect(() => {
    calcularTotal(lista);
  }, [lista])

  // Função para salvar os gastos no celular
  async function salvarGastos(gastos) {
    try {
      await AsyncStorage.setItem("gastos", JSON.stringify(gastos));
    } catch (error) {
      console.log("Erro ao salvar:", error);
    }
  }




  // Função para carregar os gastos salvos
  async function carregarGastos() {
    // Buscar os dados salvos com a chave "gastos"
    try {
      const dados = await AsyncStorage.getItem("gastos");
      // se existir algo salvo
      if (dados !== null) {
        // converter de texto para array novamente
        const listaConvertida = JSON.parse(dados);

        // atualizar o estado da lista
        setLista(listaConvertida);
      }
    } catch (error) {
      console.log("Erro ao carregar:", error);
    }
  }



  // Função chamada quando o usuário clica em "Adicionar"
  function adicionarGastos() {
    if (descricao.trim() === "" || valor.trim() === "") {
      Alert.alert("Erro", "Preencha todos os campos!");
      return; // Parar a execução
    }

    // Converte o valor digitado (texto) para número
    const valorNumero = parseFloat(valor);

    // Verificar se é um número válido
    if (isNaN(valorNumero)) {
      Alert.alert("Erro", "Digite um valor válido")
      return
    }

    // Cria um novo objeto de gasto
    const novoGasto = {
      id: Date.now().toString(), // gera um Id único
      descricao: descricao,
      valor: valorNumero
    };

    const novaLista = [...lista, novoGasto];

    // Atualizar o estado (isso faz a tela renderizar novamente)
    setLista(novaLista);

    // Salva no armazenamento do celular
    salvarGastos(novaLista);

    // Limpa os inputs
    setDescricao("");
    setValor("");
  }


  // Função para remover gastos
  function removerGasto(id) {
    // filter cria um novo array removendo o item com o id selecionado
    const novaLista = lista.filter((item) => item.id !== id)

    // Atualizar o estado
    setLista(novaLista);

    // Atualizar no armazenamento também
    salvarGastos(novaLista);
  }

  // Função que calcula o total dos gastos
  function calcularTotal(listaAtual) {
    let soma = 0;
    for (let i = 0; i < listaAtual.length; i++) {
      soma += listaAtual[i].valor;
    }

    setTotal(soma);
  }


  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Controle de Gastos</Text>

      <TextInput
        style={styles.input}
        placeholder="Descrição (ex: Mercado)"
        value={descricao}
        onChangeText={setDescricao}
      />

      <TextInput
        style={styles.input}
        placeholder="Valor (ex: 50.00)"
        keyboardType="numeric"
        value={valor}
        onChangeText={setValor}
      />

      <TouchableOpacity
        style={styles.botao}
        onPress={adicionarGastos}
      >
        <Text style={styles.textoBotao}>
          Adicionar
        </Text>
      </TouchableOpacity>


      <Text style={styles.total}>
        Total: R$ {total.toFixed(2)}
      </Text>


      <FlatList
        style={{ width: "90%", marginTop: 20 }}

        // dados da lista
        data={lista}

        // define uma chave única para cada item
        keyExtractor={(item) => item.id}

        // define como cada item será exibido
        renderItem={({ item }) => (
          <View style={styles.item}>
            <View>
              <Text style={styles.descricao}>{item.descricao}</Text>
              <Text style={styles.valor}>R$ {item.valor.toFixed(2)}</Text>
            </View>

            <TouchableOpacity onPress={() => removerGasto(item.id)}>
              <Text style={styles.remover}>❌</Text>
            </TouchableOpacity>
          </View>
        )}

      />


      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
  },

  titulo: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
    marginTop: 60,
  },

  input: {
    width: "90%",
    height: 50,
    borderWidth: 1,
    borderColor: "#ccc",
    marginBottom: 10,
    padding: 10,
    backgroundColor: "#fff",
    borderRadius: 8,
    fontSize: 16,
  },

  botao: {
    backgroundColor: "#2ecc71",
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
    marginTop: 5,
  },

  textoBotao: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  total: {
    fontSize: 22,
    fontWeight: "bold",
    marginTop: 20,
  },

  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 15,
    marginBottom: 10,
    borderRadius: 8,
  },

  descricao: {
    fontSize: 18,
    fontWeight: "bold",
  },

  valor: {
    fontSize: 16,
    color: "#555",
  },

  remover: {
    fontSize: 20,
  },

});
