import { useEffect, useState } from "react";


function App() {


  const API = "http://localhost:8000";


  const employees = [
  "Вероника",
  "Мария",
  "Иван",
  "Катя",
  "Евгенийй",
  "Лера",
  "Даша"
];

  const [meetings, setMeetings] = useState([]);


  const [aiAnalysis, setAiAnalysis] = useState("");

  const [loadingAI, setLoadingAI] = useState(false);



  const [form, setForm] = useState({

    title: "",
    participants: "",
    date: "",
    start: "",
    end: ""

  });




  function loadMeetings() {


    fetch(`${API}/meetings`)

      .then(response => response.json())

      .then(data => {

        setMeetings(data);

      })

      .catch(error => {

        console.log(
          "Ошибка загрузки:",
          error
        );

      });


  }





  useEffect(() => {

    loadMeetings();

  }, []);






  function updateForm(field, value) {


    setForm({

      ...form,

      [field]: value

    });


  }


function toggleEmployee(name){

  if(form.participants.includes(name)){


    setForm({

      ...form,

      participants:
      form.participants.filter(
        item => item !== name
      )

    });


  }

  else{


    setForm({

      ...form,

      participants:[
        ...form.participants,
        name
      ]

    });


  }

}



  function createMeeting() {


    if (
      !form.title ||
      !form.participants ||
      !form.date ||
      !form.start ||
      !form.end
    ) {



      alert(
        "Заполните все поля"
      );


      return;

    }
    if(form.participants.length === 0){

 alert(
 "Выберите участников встречи"
 );

 return;

}





    fetch(
      `${API}/meetings`,
      {

        method: "POST",

        headers: {

          "Content-Type":
          "application/json"

        },


        body: JSON.stringify({

          title:
          form.title,


          participants:
          form.participants,


          date:
          form.date,


          start:
          form.start,


          end:
          form.end

        })

      }
    )


    .then(response =>
      response.json()
    )


    .then(data => {


      if (data.error) {


        alert(

          `❌ ${data.error}\n\nЗанят: ${
            data.busy_users?.join(", ")
          }`

        );


      }

      else {


        alert(
          "✅ Встреча создана"
        );



const [form, setForm] = useState({

  title: "",

  participants: [],

  date: "",

  start: "",

  end: ""

});



        loadMeetings();


      }


    })


    .catch(error => {


      console.log(error);


      alert(
        "Ошибка создания встречи"
      );


    });


  }







  function deleteMeeting(id) {


    fetch(

      `${API}/meetings/${id}`,

      {

        method:"DELETE"

      }

    )


    .then(()=>{

      loadMeetings();

    });


  }







  function getAIAnalysis(){


    setLoadingAI(true);



    fetch(

      `${API}/ai-analysis`

    )


    .then(response =>
      response.json()
    )


    .then(data=>{


      setAiAnalysis(

        data.analysis

      );


      setLoadingAI(false);


    })


    .catch(error=>{


      console.log(error);


      setLoadingAI(false);


    });


  }







  const groupedMeetings = meetings.reduce(

    (groups, meeting)=>{


      if(!groups[meeting.date]){

        groups[meeting.date] = [];

      }


      groups[meeting.date].push(meeting);


      return groups;


    },

    {}

  );








  return (

    <div className="container">


      <h1>
        📅 AI Team Calendar
      </h1>


      <p>
        Внутренний календарь команды
      </p>





      <h2>
        Создать встречу
      </h2>





      <input

        placeholder="Название встречи"

        value={form.title}

        onChange={
          e =>
          updateForm(
            "title",
            e.target.value
          )
        }

      />




<h3>
👥 Участники
</h3>


<div className="employees">


{
employees.map(employee=>(


<label key={employee}>


<input

type="checkbox"

checked={
form.participants.includes(employee)
}

onChange={()=>toggleEmployee(employee)}

/>


{employee}


</label>


))

}


</div>





      <input

        type="date"

        value={form.date}

        onChange={
          e =>
          updateForm(
            "date",
            e.target.value
          )
        }

      />





      <input

        type="time"

        value={form.start}

        onChange={
          e =>
          updateForm(
            "start",
            e.target.value
          )
        }

      />





      <input

        type="time"

        value={form.end}

        onChange={
          e =>
          updateForm(
            "end",
            e.target.value
          )
        }

      />





      <button

        onClick={createMeeting}

      >

        Создать встречу

      </button>








      <div className="ai-box">


        <h2>
          🤖 AI Assistant
        </h2>


        <p>
          Анализ загрузки команды
        </p>



        <button

          onClick={getAIAnalysis}

        >

          {

            loadingAI

            ?

            "Анализирую..."

            :

            "Запустить AI анализ"

          }


        </button>





        {

          aiAnalysis &&


          <div className="ai-result">

            {aiAnalysis}

          </div>


        }



      </div>







      <h2>
        Расписание
      </h2>







      {

        Object.entries(groupedMeetings)


        .sort(
          ([dateA], [dateB]) =>
          dateA.localeCompare(dateB)
        )


        .map(
          ([date, dayMeetings]) => (


            <div key={date}>


              <h2>
                📅 {date}
              </h2>





              {

                dayMeetings

                .sort(
                  (a,b)=>
                  a.start.localeCompare(
                    b.start
                  )
                )


                .map(meeting => (



                  <div

                    className="card"

                    key={meeting.id}

                  >


                    <h3>

                      {meeting.title}

                    </h3>



                    <p>

                      ⏰ {meeting.start}

                      {" - "}

                      {meeting.end}

                    </p>



                    <p>

                      👥

                      {" "}

                      {
                        meeting.participants.join(
                          ", "
                        )
                      }

                    </p>




                    <button

                      onClick={
                        () =>
                        deleteMeeting(
                          meeting.id
                        )
                      }

                    >

                      Удалить

                    </button>



                  </div>



                ))

              }



            </div>


          )


        )


      }



    </div>

  );


}


export default App;