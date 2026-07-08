import { useEffect, useState } from "react";


function App() {


  const [meetings, setMeetings] = useState([]);


  const [form, setForm] = useState({

    title: "",
    participants: "",
    date: "",
    start: "",
    end: ""

  });


  const API = "http://localhost:8000";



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
          form.participants
            .split(",")
            .map(
              item => item.trim()
            ),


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


      } else {


        alert(
          "✅ Встреча создана"
        );


        setForm({

          title:"",
          participants:"",
          date:"",
          start:"",
          end:""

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

    })


    .catch(error=>{

      console.log(
        "Ошибка удаления:",
        error
      );

    });


  }





  function updateForm(field,value){


    setForm({

      ...form,

      [field]:
      value

    });


  }





  const groupedMeetings = meetings.reduce(
    (groups, meeting)=>{


      if(!groups[meeting.date]){

        groups[meeting.date]=[];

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
        Внутренний календарь встреч команды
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





      <input

        placeholder="Участники через запятую"

        value={form.participants}

        onChange={
          e =>
          updateForm(
            "participants",
            e.target.value
          )
        }

      />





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






      <h2>
        Расписание
      </h2>





      {

        Object.entries(
          groupedMeetings
        )

        .sort(
          ([dateA],[dateB]) =>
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

                      👥 {
                        meeting.participants.join(
                          ", "
                        )
                      }

                    </p>





                    <button

                      className="delete"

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