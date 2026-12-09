import React, {useEffect,useState} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import {
  View,Text,ScrollView,TouchableOpacity,TextInput,
  StatusBar,Platform,BackHandler,useWindowDimensions,Alert
} from 'react-native';

const C={
  navy:'#14283D',navy2:'#203B55',gold:'#D2AD70',
  bg:'#F1F4F7',white:'#FFFFFF',text:'#26384A',
  muted:'#778697',border:'#DFE5EB',
  green:'#39836A',greenBg:'#E7F1EC',
  blue:'#477DA9',blueBg:'#E8F0F7',
  orange:'#B98048',orangeBg:'#F5EDE3',
  purple:'#77658F',purpleBg:'#EEEAF3',
  red:'#B75B5B',redBg:'#F7EAEA',
  slate:'#526F8D',slateBg:'#E7EDF3',
  bronze:'#A87543',bronzeBg:'#F4EADF'
};

const TYPES={
  'One Seater':{capacity:1,rate:18000,color:C.bronze,bg:C.bronzeBg},
  'Two Seater':{capacity:2,rate:13000,color:C.slate,bg:C.slateBg},
  'Three Seater':{capacity:3,rate:10000,color:C.green,bg:C.greenBg}
};

const FACILITIES=[
  'Wi-Fi Internet','Water Supply','Hot Water',
  'Cold Drinking Water','Room Cleaning',
  'Common Area Cleaning','Laundry Service',
  'Solar Power Backup','Attached Washrooms'
];

const money=n=>`Rs. ${Number(n||0).toLocaleString('en-PK')}`;

const today=()=>{
  const d=new Date();
  return `${String(d.getDate()).padStart(2,'0')}-${String(d.getMonth()+1).padStart(2,'0')}-${d.getFullYear()}`;
};

const monthKey=()=>{
  const d=new Date();
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
};

const parseDate=s=>{
  if(!s)return null;
  const p=s.split('-');
  if(p.length!==3)return null;
  const d=new Date(Number(p[2]),Number(p[1])-1,Number(p[0]));
  return isNaN(d.getTime())?null:d;
};

function makeRooms(){
  const a=[];
  for(let f=1;f<=4;f++){
    for(let n=1;n<=7;n++){
      const type=n<=4?'Two Seater':n<=6?'Three Seater':'One Seater';
      a.push({
        id:`${f}${String(n).padStart(2,'0')}`,
        floor:f,type,capacity:TYPES[type].capacity,
        maintenance:false
      });
    }
  }
  return a;
}

function Panel({children,style={}}){
  return (
    <View style={{
      backgroundColor:C.white,borderRadius:14,
      borderWidth:1,borderColor:C.border,
      padding:15,marginBottom:12,...style
    }}>
      {children}
    </View>
  );
}

function Heading({title,subtitle}){
  return (
    <View style={{marginBottom:16}}>
      <Text style={{fontSize:23,fontWeight:'900',color:C.navy}}>
        {title}
      </Text>
      {!!subtitle&&<Text style={{
        fontSize:12,color:C.muted,marginTop:5,lineHeight:18
      }}>{subtitle}</Text>}
    </View>
  );
}

function Field({label,value,onChange,placeholder='',keyboardType='default'}){
  return (
    <View style={{marginBottom:10}}>
      <Text style={{
        fontSize:11,fontWeight:'800',color:C.text,marginBottom:6
      }}>{label}</Text>
      <TextInput
        value={String(value??'')}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={C.muted}
        keyboardType={keyboardType}
        style={{
          backgroundColor:'#F8FAFC',borderWidth:1,
          borderColor:C.border,borderRadius:9,
          padding:11,color:C.text,fontSize:13
        }}
      />
    </View>
  );
}

function Btn({title,onPress,color=C.navy,light=false}){
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={{
        backgroundColor:light?C.white:color,
        borderWidth:light?1:0,borderColor:color,
        padding:12,borderRadius:9,
        alignItems:'center',marginTop:6
      }}
    >
      <Text style={{
        color:light?color:C.white,
        fontWeight:'900',fontSize:11
      }}>{title}</Text>
    </TouchableOpacity>
  );
}

function Row({label,value,color=C.navy}){
  return (
    <View style={{
      flexDirection:'row',justifyContent:'space-between',
      paddingVertical:9,borderBottomWidth:1,
      borderBottomColor:C.border
    }}>
      <Text style={{fontSize:12,color:C.muted,flex:1}}>{label}</Text>
      <Text style={{
        fontSize:12,color,fontWeight:'900',
        textAlign:'right',flex:1
      }}>{String(value)}</Text>
    </View>
  );
}

function Stat({label,value,color=C.blue,bg=C.blueBg}){
  return (
    <View style={{
      width:'48.5%',backgroundColor:bg,
      borderRadius:12,padding:13,marginBottom:10,
      borderWidth:1,borderColor:color+'35'
    }}>
      <Text style={{fontSize:11,color:C.text,fontWeight:'700'}}>
        {label}
      </Text>
      <Text style={{fontSize:22,color,fontWeight:'900',marginTop:5}}>
        {value}
      </Text>
    </View>
  );
}

function DateField({label,value,onChange}){
  const [open,setOpen]=useState(false);

  const toDate=s=>{
    const p=(s||today()).split('-');
    return p.length===3
      ?new Date(Number(p[2]),Number(p[1])-1,Number(p[0]))
      :new Date();
  };

  const format=d=>
    `${String(d.getDate()).padStart(2,'0')}-${String(d.getMonth()+1).padStart(2,'0')}-${d.getFullYear()}`;

  return (
    <View style={{marginBottom:11}}>
      <Text style={{
        fontSize:11,fontWeight:'800',color:C.text,marginBottom:6
      }}>{label}</Text>
      <TouchableOpacity
        onPress={()=>setOpen(true)}
        style={{
          backgroundColor:'#F8FAFC',borderWidth:1,
          borderColor:C.border,borderRadius:10,
          padding:13,flexDirection:'row',
          justifyContent:'space-between'
        }}
      >
        <Text style={{color:C.navy,fontWeight:'800'}}>
          {value||today()}
        </Text>
        <Text style={{color:C.blue,fontWeight:'900'}}>
          SELECT DATE
        </Text>
      </TouchableOpacity>

      {open&&<DateTimePicker
        value={toDate(value)}
        mode="date"
        display={Platform.OS==='ios'?'spinner':'default'}
        onChange={(event,date)=>{
          if(Platform.OS!=='ios')setOpen(false);
          if(event.type==='set'&&date)onChange(format(date));
          if(event.type==='dismissed')setOpen(false);
        }}
      />}

      {Platform.OS==='ios'&&open&&
        <Btn title="DONE" color={C.green} onPress={()=>setOpen(false)}/>
      }
    </View>
  );
}

function RoomPicture({capacity}){
  return (
    <View style={{
      backgroundColor:'#DCE8F0',padding:14,
      borderRadius:14,borderWidth:1,
      borderColor:'#B8CAD8',marginBottom:12
    }}>
      <View style={{
        height:145,backgroundColor:'#F8FBFD',
        borderRadius:10,borderWidth:2,
        borderColor:'#AFC2D1',padding:12,
        flexDirection:'row',alignItems:'flex-end',
        justifyContent:'space-around'
      }}>
        {Array.from({length:capacity}).map((_,i)=>(
          <View key={i} style={{
            width:capacity===3?'27%':'32%',alignItems:'center'
          }}>
            <View style={{
              width:'100%',height:12,
              backgroundColor:'#8CA9BB',
              borderTopLeftRadius:5,borderTopRightRadius:5
            }}/>
            <View style={{
              width:'100%',height:43,
              backgroundColor:'#D3E4EF',
              borderWidth:2,borderColor:'#829EAF',
              borderRadius:5,justifyContent:'center',
              alignItems:'center'
            }}>
              <Text style={{fontSize:9,color:C.navy,fontWeight:'900'}}>
                BED {i+1}
              </Text>
            </View>
          </View>
        ))}
        <View style={{
          position:'absolute',top:9,right:8,
          flexDirection:'row',gap:4
        }}>
          {Array.from({length:capacity}).map((_,i)=>(
            <View key={i} style={{
              width:capacity===3?18:22,height:35,
              backgroundColor:'#A9774F',borderRadius:3,
              alignItems:'center',justifyContent:'center'
            }}>
              <Text style={{fontSize:7,color:C.white,fontWeight:'900'}}>
                W{i+1}
              </Text>
            </View>
          ))}
        </View>
      </View>
      <View style={{
        backgroundColor:C.navy,padding:10,
        borderRadius:8,marginTop:10
      }}>
        <Text style={{
          color:C.white,fontSize:11,fontWeight:'900',
          textAlign:'center'
        }}>
          {capacity} BEDS AND {capacity} WARDROBES
        </Text>
        <Text style={{
          color:'#D5DFE8',fontSize:10,
          textAlign:'center',marginTop:4
        }}>
          Attached washroom
        </Text>
      </View>
    </View>
  );
}

export default function App(){
  const {width}=useWindowDimensions();
  const tablet=width>=650;
  const pad=width<380?13:tablet?28:18;
  const maxWidth=tablet?1000:620;

  const [screen,setScreen]=useState('Dashboard');
  const [rooms,setRooms]=useState(makeRooms());
  const [students,setStudents]=useState([]);
  const [payments,setPayments]=useState([]);
  const [bookings,setBookings]=useState([]);
  const [departures,setDepartures]=useState([]);
  const [rates,setRates]=useState({
    'One Seater':'18000','Two Seater':'13000','Three Seater':'10000'
  });
  const [rateDraft,setRateDraft]=useState(rates);

  const [ready,setReady]=useState(false);
  const [selectedRoom,setSelectedRoom]=useState(null);
  const [selectedStudent,setSelectedStudent]=useState(null);
  const [editingStudent,setEditingStudent]=useState(null);
  const [editingBooking,setEditingBooking]=useState(null);
  const [roomSearch,setRoomSearch]=useState('');
  const [studentSearch,setStudentSearch]=useState('');
  const [error,setError]=useState('');

  const [showStudent,setShowStudent]=useState(false);
  const [showPayment,setShowPayment]=useState(false);
  const [showBooking,setShowBooking]=useState(false);
  const [showDeparture,setShowDeparture]=useState(false);

  const [sf,setSf]=useState({
    name:'',phone:'',university:'',room:'',
    fee:'',entryDate:today(),deposit:'0'
  });
  const [pf,setPf]=useState({
    studentId:'',amount:'',date:today(),note:''
  });
  const [bf,setBf]=useState({
    name:'',phone:'',room:'',joiningDate:'',
    advance:'0',expiryDate:''
  });
  const [df,setDf]=useState({
    studentId:'',noticeDate:today(),plannedDate:'',note:''
  });

  useEffect(()=>{
    (async()=>{
      try{
        const raw=await AsyncStorage.getItem('imperial-hostel-v2');
        if(raw){
          const d=JSON.parse(raw);
          setStudents(d.students||[]);
          setPayments(d.payments||[]);
          setBookings(d.bookings||[]);
          setDepartures(d.departures||[]);
          if(d.rates){
            setRates(d.rates);
            setRateDraft(d.rates);
          }
          if(d.rooms){
            setRooms(old=>old.map(r=>{
              const saved=d.rooms.find(x=>x.id===r.id);
              return saved?{...r,...saved}:r;
            }));
          }
        }
      }catch(e){
        Alert.alert('Storage error','Could not load saved hostel records.');
      }finally{
        setReady(true);
      }
    })();
  },[]);

  useEffect(()=>{
    if(ready){
      AsyncStorage.setItem('imperial-hostel-v2',JSON.stringify({
        students,payments,bookings,departures,rates,rooms
      })).catch(()=>Alert.alert('Save error','Could not save local records.'));
    }
  },[ready,students,payments,bookings,departures,rates,rooms]);

  const active=students.filter(s=>s.active!==false);

  const occupiedBeds=rooms.reduce(
    (n,r)=>n+active.filter(s=>s.room===r.id).length,0
  );

  const totalBeds=rooms.reduce((n,r)=>n+r.capacity,0);
  const totalRooms=rooms.length;

  const occupiedCount=r=>active.filter(s=>s.room===r.id).length;
  const free=r=>Math.max(0,r.capacity-occupiedCount(r));

  // Available Rooms means completely empty rooms only.
  const availableRooms=rooms.filter(
    r=>!r.maintenance&&occupiedCount(r)===0
  );

  // Available Beds includes empty seats inside partly occupied rooms.
  const availableBeds=rooms
    .filter(r=>!r.maintenance)
    .reduce((n,r)=>n+free(r),0);

  const fullRooms=rooms.filter(
    r=>!r.maintenance&&free(r)===0
  );

  const maintenanceRooms=rooms.filter(r=>r.maintenance);

  const roomStatus=r=>
    r.maintenance?'Maintenance':
    occupiedCount(r)===0?'Available':
    free(r)===0?'Full':'Partially Occupied';

  const studentPayments=id=>payments.filter(p=>p.studentId===id);

  const paid=id=>studentPayments(id)
    .filter(p=>p.month===monthKey())
    .reduce((n,p)=>n+Number(p.amount),0);

  const balance=s=>Math.max(0,Number(s.fee)-paid(s.id));

  const paymentStatus=s=>
    paid(s.id)>=Number(s.fee)?'Paid':
    paid(s.id)>0?'Partial':
    new Date().getDate()>7?'Overdue':'Unpaid';

  const collected=payments
    .filter(p=>p.month===monthKey())
    .reduce((n,p)=>n+Number(p.amount),0);

  const outstanding=active.reduce((n,s)=>n+balance(s),0);

  const nav=x=>{
    setSelectedRoom(null);
    setSelectedStudent(null);
    setScreen(x);
    setError('');
  };

  const back=()=>{
    if(selectedRoom){setSelectedRoom(null);return true;}
    if(selectedStudent){setSelectedStudent(null);return true;}
    if(['Bookings','Departures','Fees','Facilities','Reports'].includes(screen)){
      setScreen('More');return true;
    }
    return false;
  };

  useEffect(()=>{
    const sub=BackHandler.addEventListener('hardwareBackPress',back);
    return ()=>sub.remove();
  },[screen,selectedRoom,selectedStudent]);
    const saveStudent=()=>{
    const r=rooms.find(x=>x.id===sf.room.trim());

    if(!sf.name.trim()||!sf.phone.trim()||!sf.university.trim()||!r){
      setError('Enter student name, phone, university and valid room.');
      return;
    }

    const old=editingStudent
      ?students.find(x=>x.id===editingStudent):null;

    const used=active.filter(
      x=>x.room===r.id&&x.id!==editingStudent
    ).length;

    if(r.maintenance||used>=r.capacity){
      setError('This room has no available bed.');
      return;
    }

    const record={
      ...(old||{}),
      id:old?.id||String(Date.now()),
      name:sf.name.trim(),
      phone:sf.phone.trim(),
      university:sf.university.trim(),
      room:r.id,
      roomType:r.type,
      fee:Number(sf.fee||rates[r.type]),
      entryDate:sf.entryDate||today(),
      deposit:Number(sf.deposit||0),
      depositRefunded:old?.depositRefunded||0,
      active:true
    };

    if(old){
      setStudents(p=>p.map(x=>x.id===old.id?record:x));
    }else{
      setStudents(p=>[...p,record]);
    }

    setShowStudent(false);
    setEditingStudent(null);
    setSelectedStudent(record);
    setSf({
      name:'',phone:'',university:'',room:'',
      fee:'',entryDate:today(),deposit:'0'
    });
    setError('');
  };

  const recordPayment=()=>{
    const s=students.find(x=>x.id===pf.studentId);
    const amount=Number(pf.amount);

    if(!s||amount<=0){
      setError('Select a student and enter a valid payment.');
      return;
    }

    setPayments(p=>[...p,{
      id:String(Date.now()),
      studentId:s.id,
      amount,
      date:pf.date||today(),
      month:monthKey(),
      note:pf.note
    }]);

    setShowPayment(false);
    setError('');
  };

  const saveBooking=()=>{
    const r=rooms.find(x=>x.id===bf.room);

    if(!bf.name.trim()||!bf.phone.trim()||!r){
      setError('Enter name, phone and a valid room.');
      return;
    }

    const conflict=bookings.some(
      b=>b.id!==editingBooking&&
      b.room===r.id&&
      ['Pending','Confirmed'].includes(b.status)
    );

    if(conflict){
      setError('This room already has an active booking.');
      return;
    }

    if(!editingBooking&&free(r)<r.capacity){
      setError('Choose a completely empty room for a new booking.');
      return;
    }

    const record={
      id:editingBooking||String(Date.now()),
      ...bf,
      advance:Number(bf.advance||0),
      status:editingBooking
        ?bookings.find(x=>x.id===editingBooking)?.status||'Pending'
        :'Pending'
    };

    setBookings(p=>editingBooking
      ?p.map(x=>x.id===editingBooking?record:x)
      :[record,...p]
    );

    setShowBooking(false);
    setEditingBooking(null);
    setBf({
      name:'',phone:'',room:'',joiningDate:'',
      advance:'0',expiryDate:''
    });
    setError('');
  };

  const saveDeparture=()=>{
    const s=students.find(x=>x.id===df.studentId);
    const start=parseDate(df.noticeDate);
    const end=parseDate(df.plannedDate);

    if(!s||!start||!end){
      setError('Select a student and both dates.');
      return;
    }

    if(end<start){
      setError('Departure date cannot be before notice date.');
      return;
    }

    const days=Math.ceil((end-start)/86400000);
    if(days<15){
      setError('Minimum 15 days notice is required.');
      return;
    }

    setDepartures(p=>[
      {id:String(Date.now()),...df,status:'Notice Given'},
      ...p
    ]);
    setShowDeparture(false);
    setError('');
  };

  const updateRates=()=>{
    for(const t of Object.keys(TYPES)){
      if(!Number(rateDraft[t])||Number(rateDraft[t])<=0){
        Alert.alert('Invalid rate',`Enter a valid rate for ${t}.`);
        return;
      }
    }
    setRates({...rateDraft});
    Alert.alert('Saved','Standard room rates updated.');
  };

  const addPaymentFor=s=>{
    setPf({
      studentId:s.id,
      amount:String(balance(s)),
      date:today(),
      note:''
    });
    setShowPayment(true);
    setError('');
  };

  const dashboard=()=>(
    <>
      <Heading
        title="Dashboard"
        subtitle="Imperial Boys Hostel · Live management overview"
      />

      <View style={{
        flexDirection:'row',
        flexWrap:'wrap',
        justifyContent:'space-between'
      }}>
        <Stat label="Total Rooms" value={totalRooms} color={C.blue} bg={C.blueBg}/>
        <Stat label="Total Beds" value={totalBeds} color={C.purple} bg={C.purpleBg}/>
        <Stat label="Occupied Beds" value={occupiedBeds} color={C.orange} bg={C.orangeBg}/>
        <Stat label="Available Beds" value={availableBeds} color={C.green} bg={C.greenBg}/>
        <Stat label="Completely Empty Rooms" value={availableRooms.length} color={C.green} bg={C.greenBg}/>
        <Stat label="Active Students" value={active.length}/>
      </View>

      <Panel style={{
        backgroundColor:C.navy,
        borderColor:C.gold,
        borderBottomWidth:4
      }}>
        <Text style={{
          color:C.gold,
          fontWeight:'900',
          fontSize:14
        }}>
          IMPERIAL BOYS HOSTEL
        </Text>

        <Text style={{
          color:C.white,
          fontWeight:'800',
          fontSize:12,
          marginTop:7
        }}>
          Hostel City, Lane No. 10, Street No. 4, Islamabad
        </Text>

        <View style={{
          flexDirection:'row',
          flexWrap:'wrap',
          justifyContent:'space-between',
          marginTop:14
        }}>
          {[
            ['04','Floors'],
            ['28','Rooms'],
            ['60','Beds'],
            ['24/7','Support']
          ].map(([v,l])=>(
            <View key={l} style={{
              width:'48%',
              backgroundColor:C.navy2,
              padding:12,
              borderRadius:9,
              marginBottom:8
            }}>
              <Text style={{
                color:C.gold,
                fontSize:21,
                fontWeight:'900'
              }}>
                {v}
              </Text>
              <Text style={{color:C.white,fontSize:10}}>
                {l}
              </Text>
            </View>
          ))}
        </View>

        <Text style={{
          color:'#D5DFE8',
          fontSize:10,
          lineHeight:18
        }}>
          Wi-Fi · Water · Hot Water · Laundry · Cleaning · Solar Backup · Attached Washrooms
        </Text>
        <Text style={{
          color:C.gold,
          fontSize:10,
          marginTop:5
        }}>
          Mess service is not available.
        </Text>
      </Panel>

      <Heading
        title="Financial Overview"
        subtitle={`Current month: ${monthKey()}`}
      />

      <View style={{
        flexDirection:'row',
        flexWrap:'wrap',
        justifyContent:'space-between'
      }}>
        <Stat label="Collected This Month" value={money(collected)} color={C.green} bg={C.greenBg}/>
        <Stat label="Outstanding Fees" value={money(outstanding)} color={C.red} bg={C.redBg}/>
        <Stat label="Overdue Students" value={active.filter(s=>paymentStatus(s)==='Overdue').length} color={C.orange} bg={C.orangeBg}/>
        <Stat label="Pending Bookings" value={bookings.filter(b=>b.status==='Pending').length} color={C.purple} bg={C.purpleBg}/>
      </View>

      <Panel>
        <Text style={{
          fontWeight:'900',
          color:C.navy,
          marginBottom:10
        }}>
          QUICK ACTIONS
        </Text>
        <Btn
          title="NEW STUDENT ADMISSION"
          color={C.green}
          onPress={()=>{
            setEditingStudent(null);
            setSf({
              name:'',phone:'',university:'',room:'',
              fee:'',entryDate:today(),deposit:'0'
            });
            setShowStudent(true);
            setError('');
            nav('Students');
          }}
        />
        <Btn title="VIEW ROOMS" color={C.blue} onPress={()=>nav('Rooms')}/>
        <Btn title="RECORD PAYMENT" color={C.orange} onPress={()=>nav('Fees')}/>
        <Btn title="VIEW REPORTS" color={C.purple} onPress={()=>nav('Reports')}/>
      </Panel>

      <Panel>
        <Text style={{fontWeight:'900',color:C.navy}}>
          TODAY'S HOSTEL STATUS
        </Text>
        <Row label="Completely empty rooms" value={availableRooms.length} color={C.green}/>
        <Row label="Free beds in all rooms" value={availableBeds} color={C.blue}/>
        <Row label="Fully occupied rooms" value={fullRooms.length} color={C.red}/>
        <Row label="Maintenance rooms" value={maintenanceRooms.length} color={C.purple}/>
      </Panel>
    </>
  );

  const roomsPage=()=>{
    const roomColor=r=>
      r.maintenance?C.purple:
      occupiedCount(r)===0?C.green:
      free(r)===0?C.red:C.orange;

    const roomBg=r=>
      r.maintenance?C.purpleBg:
      occupiedCount(r)===0?C.greenBg:
      free(r)===0?C.redBg:C.orangeBg;

    return (
      <>
        <Heading
          title="Rooms Management"
          subtitle="Only completely empty rooms count as available rooms. Empty seats are counted separately."
        />

        <View style={{
          flexDirection:'row',
          flexWrap:'wrap',
          justifyContent:'space-between'
        }}>
          <Stat
            label="Available Rooms"
            value={availableRooms.length}
            color={C.green}
            bg={C.greenBg}
          />
          <Stat
            label="Available Beds"
            value={availableBeds}
            color={C.blue}
            bg={C.blueBg}
          />
          <Stat
            label="Full Rooms"
            value={fullRooms.length}
            color={C.red}
            bg={C.redBg}
          />
          <Stat
            label="Maintenance Rooms"
            value={maintenanceRooms.length}
            color={C.purple}
            bg={C.purpleBg}
          />
        </View>

        <Panel>
          <Text style={{
            color:C.navy,
            fontWeight:'900',
            marginBottom:10
          }}>
            ROOM STATUS
          </Text>
          {[
            ['Completely Available',C.green],
            ['Partially Occupied',C.orange],
            ['Full',C.red],
            ['Maintenance',C.purple]
          ].map(([label,color])=>(
            <View key={label} style={{
              flexDirection:'row',
              alignItems:'center',
              marginBottom:9
            }}>
              <View style={{
                width:12,height:12,borderRadius:4,
                backgroundColor:color,marginRight:9
              }}/>
              <Text style={{
                fontSize:11,
                color:C.text,
                fontWeight:'700'
              }}>{label}</Text>
            </View>
          ))}
        </Panel>

        <Field
          label="SEARCH ROOM NUMBER"
          value={roomSearch}
          onChange={setRoomSearch}
          placeholder="Example: 101"
        />

        {[1,2,3,4].map(f=>(
          <View key={f}>
            <View style={{
              backgroundColor:C.navy,
              padding:12,
              borderRadius:9,
              marginBottom:10,
              marginTop:9
            }}>
              <Text style={{
                color:C.white,
                fontSize:14,
                fontWeight:'900'
              }}>
                FLOOR {f}
              </Text>
              <Text style={{
                color:'#D5DFE8',
                fontSize:10,
                marginTop:3
              }}>
                Seven rooms
              </Text>
            </View>

            <View style={{
              flexDirection:'row',
              flexWrap:'wrap',
              justifyContent:'space-between'
            }}>
              {rooms.filter(r=>
                r.floor===f&&r.id.includes(roomSearch.trim())
              ).map(r=>(
                <TouchableOpacity
                  key={r.id}
                  activeOpacity={0.8}
                  onPress={()=>setSelectedRoom(r)}
                  style={{
                    width:tablet?'31.5%':'48.5%',
                    backgroundColor:roomBg(r),
                    borderColor:roomColor(r),
                    borderWidth:1.5,
                    borderRadius:12,
                    padding:12,
                    marginBottom:10
                  }}
                >
                  <View style={{
                    flexDirection:'row',
                    justifyContent:'space-between',
                    alignItems:'center'
                  }}>
                    <Text style={{
                      fontSize:21,
                      color:C.navy,
                      fontWeight:'900'
                    }}>{r.id}</Text>
                    <View style={{
                      width:10,height:10,
                      borderRadius:5,
                      backgroundColor:roomColor(r)
                    }}/>
                  </View>

                  <Text style={{
                    fontSize:10,
                    color:C.text,
                    fontWeight:'800',
                    marginTop:5
                  }}>{r.type}</Text>

                  <Text style={{
                    fontSize:10,
                    color:roomColor(r),
                    fontWeight:'900',
                    marginTop:8
                  }}>{roomStatus(r).toUpperCase()}</Text>

                  <View style={{
                    backgroundColor:C.white,
                    padding:8,
                    borderRadius:7,
                    marginTop:8
                  }}>
                    <Text style={{
                      fontSize:10,
                      color:C.navy,
                      fontWeight:'900',
                      textAlign:'center'
                    }}>
                      {free(r)} OF {r.capacity} BEDS FREE
                    </Text>
                  </View>

                  <Text style={{
                    fontSize:10,
                    color:C.navy,
                    fontWeight:'900',
                    marginTop:9,
                    textAlign:'center'
                  }}>
                    VIEW DETAILS
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ))}
      </>
    );
  };

  const roomDetails=()=>{
    const r=rooms.find(x=>x.id===selectedRoom?.id);
    if(!r)return null;

    const list=active.filter(s=>s.room===r.id);

    return (
      <>
        <Btn
          title="BACK TO ROOMS"
          color={C.navy}
          onPress={()=>setSelectedRoom(null)}
        />

        <Heading
          title={`ROOM ${r.id}`}
          subtitle={`Floor ${r.floor} · ${r.type}`}
        />

        <Panel>
          <RoomPicture capacity={r.capacity}/>
          <Row label="Room number" value={r.id}/>
          <Row label="Room type" value={r.type}/>
          <Row label="Capacity" value={r.capacity}/>
          <Row label="Occupied beds" value={list.length}/>
          <Row label="Available beds" value={free(r)} color={C.green}/>
          <Row label="Monthly standard rate" value={money(rates[r.type])}/>
          <Row label="Status" value={roomStatus(r)}/>
          <Row label="Attached washroom" value="Yes"/>
        </Panel>

        <Panel>
          <Text style={{
            fontWeight:'900',
            color:C.navy,
            marginBottom:9
          }}>
            ASSIGNED STUDENTS
          </Text>

          {list.length===0&&(
            <Text style={{color:C.muted,fontSize:12}}>
              This room is completely empty.
            </Text>
          )}

          {list.map(s=>(
            <TouchableOpacity
              key={s.id}
              onPress={()=>setSelectedStudent(s)}
              style={{
                backgroundColor:C.blueBg,
                padding:11,
                borderRadius:9,
                marginBottom:7
              }}
            >
              <Text style={{fontWeight:'900',color:C.navy}}>
                {s.name}
              </Text>
              <Text style={{
                color:C.muted,
                fontSize:10,
                marginTop:4
              }}>
                {s.phone} · {s.university}
              </Text>
              <Text style={{
                color:C.blue,
                fontWeight:'800',
                fontSize:10,
                marginTop:5
              }}>
                Monthly fee: {money(s.fee)}
              </Text>
            </TouchableOpacity>
          ))}

          <Btn
            title="ADMIT STUDENT TO THIS ROOM"
            color={C.green}
            onPress={()=>{
              setEditingStudent(null);
              setSf({
                name:'',phone:'',university:'',
                room:r.id,fee:String(rates[r.type]),
                entryDate:today(),deposit:'0'
              });
              setSelectedRoom(null);
              setScreen('Students');
              setShowStudent(true);
              setError('');
            }}
          />
        </Panel>

        <Btn
          title={r.maintenance?'MARK ROOM AVAILABLE':'MARK ROOM FOR MAINTENANCE'}
          color={C.purple}
          onPress={()=>{
            if(!r.maintenance&&list.length>0){
              Alert.alert('Room occupied','Transfer or remove residents before maintenance.');
              return;
            }
            setRooms(p=>p.map(x=>
              x.id===r.id?{...x,maintenance:!x.maintenance}:x
            ));
            setSelectedRoom({...r,maintenance:!r.maintenance});
          }}
        />
      </>
    );
  };

  const studentsPage=()=>{
    const list=active.filter(s=>
      `${s.name} ${s.phone} ${s.university} ${s.room}`
        .toLowerCase().includes(studentSearch.toLowerCase())
    );

    return (
      <>
        <Heading
          title="Students"
          subtitle="Manage admissions, room allocations and student records."
        />

        <Btn
          title="ADD NEW STUDENT"
          color={C.green}
          onPress={()=>{
            setEditingStudent(null);
            setSf({
              name:'',phone:'',university:'',room:'',
              fee:'',entryDate:today(),deposit:'0'
            });
            setShowStudent(true);
            setError('');
          }}
        />

        {showStudent&&(
          <Panel style={{borderTopWidth:4,borderTopColor:C.gold}}>
            <Text style={{
              fontWeight:'900',
              color:C.navy,
              marginBottom:10
            }}>
              {editingStudent?'EDIT STUDENT':'NEW ADMISSION'}
            </Text>

            <Field label="Student name" value={sf.name} onChange={v=>setSf(p=>({...p,name:v}))}/>
            <Field label="Phone number" value={sf.phone} onChange={v=>setSf(p=>({...p,phone:v}))} keyboardType="phone-pad"/>
            <Field label="University" value={sf.university} onChange={v=>setSf(p=>({...p,university:v}))}/>
            <Field
              label="Room number"
              value={sf.room}
              onChange={v=>{
                const r=rooms.find(x=>x.id===v);
                setSf(p=>({...p,room:v,fee:r?String(rates[r.type]):p.fee}));
              }}
              placeholder="Example: 101"
              keyboardType="numeric"
            />
            <Field
              label="Agreed monthly fee (Rs.)"
              value={sf.fee}
              onChange={v=>setSf(p=>({...p,fee:v}))}
              keyboardType="numeric"
            />
            <DateField
              label="ADMISSION DATE"
              value={sf.entryDate}
              onChange={v=>setSf(p=>({...p,entryDate:v}))}
            />
            <Field
              label="Security deposit (Rs.)"
              value={sf.deposit}
              onChange={v=>setSf(p=>({...p,deposit:v}))}
              keyboardType="numeric"
            />

            {!!error&&<Text style={{color:C.red}}>{error}</Text>}

            <Btn
              title={editingStudent?'SAVE CHANGES':'SAVE ADMISSION'}
              color={C.green}
              onPress={saveStudent}
            />
            <Btn
              title="CANCEL"
              color={C.muted}
              light
              onPress={()=>{
                setShowStudent(false);
                setEditingStudent(null);
                setError('');
              }}
            />
          </Panel>
        )}

        <Field
          label="SEARCH STUDENTS"
          value={studentSearch}
          onChange={setStudentSearch}
          placeholder="Name, phone, university or room"
        />

        <Text style={{
          color:C.navy,
          fontWeight:'900',
          marginBottom:8
        }}>
          ACTIVE STUDENTS ({list.length})
        </Text>

        {list.map(s=>(
          <TouchableOpacity
            key={s.id}
            onPress={()=>setSelectedStudent(s)}
          >
            <Panel>
              <Text style={{
                color:C.navy,
                fontWeight:'900',
                fontSize:15
              }}>{s.name}</Text>
              <Row label="Room" value={s.room}/>
              <Row label="University" value={s.university}/>
              <Row label="Monthly fee" value={money(s.fee)}/>
              <Row label="Admission date" value={s.entryDate}/>
              <Row label="Payment status" value={paymentStatus(s)}/>
              <Text style={{
                fontSize:10,
                color:C.blue,
                fontWeight:'900',
                marginTop:7
              }}>OPEN STUDENT RECORD</Text>
            </Panel>
          </TouchableOpacity>
        ))}
      </>
    );
  };

  const studentDetails=()=>{
    const s=students.find(x=>x.id===selectedStudent?.id);
    if(!s)return null;
    const history=studentPayments(s.id);

    return (
      <>
        <Btn
          title="BACK TO STUDENTS"
          color={C.navy}
          onPress={()=>setSelectedStudent(null)}
        />

        <Heading title={s.name} subtitle={`Student record · Room ${s.room}`}/>

        <Panel>
          <Row label="Phone" value={s.phone}/>
          <Row label="University" value={s.university}/>
          <Row label="Room type" value={s.roomType}/>
          <Row label="Admission date" value={s.entryDate}/>
          <Row label="Agreed monthly fee" value={money(s.fee)}/>
          <Row label="Security deposit" value={money(s.deposit)}/>
          <Row label="Paid this month" value={money(paid(s.id))} color={C.green}/>
          <Row label="Balance" value={money(balance(s))} color={C.red}/>
          <Row label="Payment status" value={paymentStatus(s)}/>
        </Panel>

        <Btn
          title="EDIT STUDENT / TRANSFER ROOM"
          color={C.blue}
          onPress={()=>{
            setEditingStudent(s.id);
            setSf({
              name:s.name,phone:s.phone,university:s.university,
              room:s.room,fee:String(s.fee),
              entryDate:s.entryDate,deposit:String(s.deposit||0)
            });
            setSelectedStudent(null);
            setScreen('Students');
            setShowStudent(true);
          }}
        />

        <Btn
          title="RECORD PAYMENT"
          color={C.green}
          onPress={()=>addPaymentFor(s)}
        />

        {showPayment&&(
          <Panel>
            <Text style={{
              fontWeight:'900',
              color:C.navy,
              marginBottom:10
            }}>RECORD PAYMENT</Text>

            <Field
              label="Amount received (Rs.)"
              value={pf.amount}
              onChange={v=>setPf(p=>({...p,amount:v}))}
              keyboardType="numeric"
            />
            <DateField
              label="PAYMENT DATE"
              value={pf.date}
              onChange={v=>setPf(p=>({...p,date:v}))}
            />
            <Field
              label="Payment note"
              value={pf.note}
              onChange={v=>setPf(p=>({...p,note:v}))}
            />

            {!!error&&<Text style={{color:C.red}}>{error}</Text>}
            <Btn title="CONFIRM PAYMENT" color={C.green} onPress={recordPayment}/>
            <Btn title="CANCEL" color={C.muted} light onPress={()=>setShowPayment(false)}/>
          </Panel>
        )}

        <Panel>
          <Text style={{fontWeight:'900',color:C.navy,marginBottom:8}}>
            PAYMENT HISTORY
          </Text>
          {history.length===0&&<Text style={{color:C.muted}}>No payments recorded.</Text>}
          {history.map(p=>(
            <View key={p.id}>
              <Row label={p.date} value={money(p.amount)} color={C.green}/>
              {!!p.note&&<Text style={{fontSize:10,color:C.muted}}>{p.note}</Text>}
            </View>
          ))}
        </Panel>

        <Btn
          title="MARK ACTUAL DEPARTURE"
          color={C.red}
          onPress={()=>{
            Alert.alert(
              'Confirm departure',
              'Has this student actually left the hostel?',
              [
                {text:'Cancel',style:'cancel'},
                {
                  text:'Confirm',
                  style:'destructive',
                  onPress:()=>{
                    setStudents(p=>p.map(x=>
                      x.id===s.id?{...x,active:false,departureDate:today()}:x
                    ));
                    setSelectedStudent(null);
                  }
                }
              ]
            );
          }}
        />
      </>
    );
  };
    const bookingsPage=()=>(
    <>
      <Heading
        title="Bookings"
        subtitle="Manage prospective residents and room reservations."
      />

      <Btn
        title="ADD NEW BOOKING"
        color={C.green}
        onPress={()=>{
          setEditingBooking(null);
          setBf({
            name:'',phone:'',room:'',
            joiningDate:'',advance:'0',expiryDate:''
          });
          setShowBooking(true);
          setError('');
        }}
      />

      {showBooking&&(
        <Panel>
          <Text style={{
            fontWeight:'900',color:C.navy,marginBottom:10
          }}>
            {editingBooking?'EDIT BOOKING':'NEW BOOKING'}
          </Text>

          <Field label="Resident name" value={bf.name} onChange={v=>setBf(p=>({...p,name:v}))}/>
          <Field label="Phone number" value={bf.phone} onChange={v=>setBf(p=>({...p,phone:v}))} keyboardType="phone-pad"/>
          <Field label="Room number" value={bf.room} onChange={v=>setBf(p=>({...p,room:v}))} keyboardType="numeric"/>

          <DateField
            label="JOINING DATE"
            value={bf.joiningDate}
            onChange={v=>setBf(p=>({...p,joiningDate:v}))}
          />

          <Field
            label="Advance payment (Rs.)"
            value={bf.advance}
            onChange={v=>setBf(p=>({...p,advance:v}))}
            keyboardType="numeric"
          />

          <DateField
            label="BOOKING EXPIRY DATE"
            value={bf.expiryDate}
            onChange={v=>setBf(p=>({...p,expiryDate:v}))}
          />

          {!!error&&<Text style={{color:C.red}}>{error}</Text>}

          <Btn
            title={editingBooking?'SAVE CHANGES':'SAVE BOOKING'}
            color={C.green}
            onPress={saveBooking}
          />
          <Btn
            title="CANCEL"
            color={C.muted}
            light
            onPress={()=>{
              setShowBooking(false);
              setEditingBooking(null);
              setError('');
            }}
          />
        </Panel>
      )}

      {bookings.length===0&&(
        <Panel>
          <Text style={{color:C.muted}}>No bookings recorded.</Text>
        </Panel>
      )}

      {bookings.map(b=>(
        <Panel key={b.id}>
          <Text style={{
            fontWeight:'900',fontSize:15,color:C.navy
          }}>{b.name}</Text>
          <Row label="Phone" value={b.phone}/>
          <Row label="Room" value={b.room}/>
          <Row label="Joining date" value={b.joiningDate||'Not set'}/>
          <Row label="Advance" value={money(b.advance)}/>
          <Row label="Expiry date" value={b.expiryDate||'Not set'}/>
          <Row label="Status" value={b.status}/>

          {b.status!=='Cancelled'&&(
            <Btn
              title="EDIT BOOKING"
              color={C.blue}
              onPress={()=>{
                setEditingBooking(b.id);
                setBf({
                  name:b.name,phone:b.phone,room:b.room,
                  joiningDate:b.joiningDate||'',
                  advance:String(b.advance||0),
                  expiryDate:b.expiryDate||''
                });
                setShowBooking(true);
              }}
            />
          )}

          {b.status==='Pending'&&(
            <Btn
              title="CONFIRM BOOKING"
              color={C.green}
              onPress={()=>{
                setBookings(p=>p.map(x=>
                  x.id===b.id?{...x,status:'Confirmed'}:x
                ));
              }}
            />
          )}

          {b.status!=='Cancelled'&&(
            <Btn
              title="CANCEL BOOKING"
              color={C.red}
              onPress={()=>{
                Alert.alert('Cancel booking','Cancel this reservation?',[
                  {text:'Keep',style:'cancel'},
                  {
                    text:'Cancel',
                    style:'destructive',
                    onPress:()=>setBookings(p=>p.map(x=>
                      x.id===b.id?{...x,status:'Cancelled'}:x
                    ))
                  }
                ]);
              }}
            />
          )}
        </Panel>
      ))}
    </>
  );

  const departuresPage=()=>(
    <>
      <Heading
        title="Departures"
        subtitle="Manage leaving notices and confirm actual departures."
      />

      <Btn
        title="ADD DEPARTURE NOTICE"
        color={C.orange}
        onPress={()=>{
          setDf({
            studentId:'',noticeDate:today(),
            plannedDate:'',note:''
          });
          setShowDeparture(!showDeparture);
          setError('');
        }}
      />

      {showDeparture&&(
        <Panel>
          <Text style={{
            fontWeight:'900',color:C.navy,marginBottom:9
          }}>SELECT STUDENT</Text>

          {active.map(s=>(
            <TouchableOpacity
              key={s.id}
              onPress={()=>setDf(p=>({...p,studentId:s.id}))}
              style={{
                padding:10,
                borderWidth:1,
                borderColor:df.studentId===s.id?C.green:C.border,
                backgroundColor:df.studentId===s.id?C.greenBg:C.white,
                borderRadius:9,
                marginBottom:6
              }}
            >
              <Text style={{color:C.navy,fontWeight:'800'}}>
                {s.name} · Room {s.room}
              </Text>
            </TouchableOpacity>
          ))}

          <DateField
            label="NOTICE DATE"
            value={df.noticeDate}
            onChange={v=>setDf(p=>({...p,noticeDate:v}))}
          />

          <DateField
            label="PLANNED DEPARTURE DATE"
            value={df.plannedDate}
            onChange={v=>setDf(p=>({...p,plannedDate:v}))}
          />

          <Field
            label="Notes"
            value={df.note}
            onChange={v=>setDf(p=>({...p,note:v}))}
          />

          {!!error&&<Text style={{color:C.red}}>{error}</Text>}

          <Btn
            title="SAVE DEPARTURE NOTICE"
            color={C.green}
            onPress={saveDeparture}
          />
          <Btn
            title="CANCEL"
            color={C.muted}
            light
            onPress={()=>{
              setShowDeparture(false);
              setError('');
            }}
          />
        </Panel>
      )}

      {departures.length===0&&(
        <Panel>
          <Text style={{color:C.muted}}>No departure notices.</Text>
        </Panel>
      )}

      {departures.map(d=>{
        const s=students.find(x=>x.id===d.studentId);
        return (
          <Panel key={d.id}>
            <Text style={{
              color:C.navy,fontWeight:'900',fontSize:15
            }}>{s?.name||'Student'}</Text>

            <Row label="Notice date" value={d.noticeDate}/>
            <Row label="Planned departure" value={d.plannedDate}/>
            <Row label="Status" value={d.status}/>

            {d.status!=='Completed'&&(
              <>
                <Btn
                  title="CONFIRM ACTUAL DEPARTURE"
                  color={C.red}
                  onPress={()=>{
                    Alert.alert(
                      'Confirm departure',
                      'Only release the bed after the student has actually left.',
                      [
                        {text:'Cancel',style:'cancel'},
                        {
                          text:'Confirm',
                          style:'destructive',
                          onPress:()=>{
                            setStudents(p=>p.map(x=>
                              x.id===d.studentId
                                ?{...x,active:false,departureDate:today()}
                                :x
                            ));
                            setDepartures(p=>p.map(x=>
                              x.id===d.id?{...x,status:'Completed'}:x
                            ));
                          }
                        }
                      ]
                    );
                  }}
                />

                <Btn
                  title="CANCEL NOTICE"
                  color={C.muted}
                  light
                  onPress={()=>{
                    Alert.alert('Cancel notice','Remove this notice?',[
                      {text:'Keep',style:'cancel'},
                      {
                        text:'Remove',
                        style:'destructive',
                        onPress:()=>setDepartures(p=>p.filter(x=>x.id!==d.id))
                      }
                    ]);
                  }}
                />
              </>
            )}
          </Panel>
        );
      })}
    </>
  );

  const feesPage=()=>(
    <>
      <Heading
        title="Fees & Payments"
        subtitle="Manage standard rates and student fee collection."
      />

      <Panel>
        <Text style={{
          fontWeight:'900',color:C.navy,marginBottom:10
        }}>STANDARD MONTHLY ROOM RATES</Text>

        {Object.keys(TYPES).map(t=>(
          <Field
            key={t}
            label={`${t} (Rs.)`}
            value={rateDraft[t]}
            onChange={v=>setRateDraft(p=>({...p,[t]:v}))}
            keyboardType="numeric"
          />
        ))}

        <Text style={{
          fontSize:10,color:C.muted,marginBottom:8
        }}>
          Existing students keep their agreed fee when standard rates change.
        </Text>

        <Btn
          title="SAVE RATES"
          color={C.green}
          onPress={updateRates}
        />
      </Panel>

      <View style={{
        flexDirection:'row',
        flexWrap:'wrap',
        justifyContent:'space-between'
      }}>
        <Stat label="Collected This Month" value={money(collected)} color={C.green} bg={C.greenBg}/>
        <Stat label="Outstanding" value={money(outstanding)} color={C.red} bg={C.redBg}/>
        <Stat label="Overdue Students" value={active.filter(s=>paymentStatus(s)==='Overdue').length} color={C.orange} bg={C.orangeBg}/>
        <Stat label="Payment Entries" value={payments.filter(p=>p.month===monthKey()).length}/>
      </View>

      <Text style={{
        fontWeight:'900',color:C.navy,marginVertical:9
      }}>MONTHLY STUDENT PAYMENT STATUS</Text>

      {active.map(s=>(
        <Panel key={s.id}>
          <Text style={{fontWeight:'900',color:C.navy}}>
            {s.name} · Room {s.room}
          </Text>
          <Row label="Monthly fee" value={money(s.fee)}/>
          <Row label="Paid this month" value={money(paid(s.id))} color={C.green}/>
          <Row label="Remaining balance" value={money(balance(s))} color={C.red}/>

          <View style={{
            backgroundColor:paymentStatus(s)==='Paid'?C.greenBg:
              paymentStatus(s)==='Partial'?C.orangeBg:C.redBg,
            borderRadius:7,padding:8,marginTop:7
          }}>
            <Text style={{
              fontWeight:'900',fontSize:10,
              color:paymentStatus(s)==='Paid'?C.green:
                paymentStatus(s)==='Partial'?C.orange:C.red
            }}>
              {paymentStatus(s).toUpperCase()}
            </Text>
          </View>

          <Btn
            title="RECORD PAYMENT"
            color={C.green}
            onPress={()=>addPaymentFor(s)}
          />
        </Panel>
      ))}

      <Text style={{fontSize:10,color:C.muted}}>
        Payment window: 1st to 7th. Unpaid balances become overdue after the 7th.
      </Text>
    </>
  );

  const reportsPage=()=>(
    <>
      <Heading
        title="Reports & Overview"
        subtitle="Current financial and occupancy performance."
      />

      <View style={{
        flexDirection:'row',
        flexWrap:'wrap',
        justifyContent:'space-between'
      }}>
        <Stat label="Active Students" value={active.length}/>
        <Stat label="Available Rooms" value={availableRooms.length} color={C.green} bg={C.greenBg}/>
        <Stat label="Available Beds" value={availableBeds} color={C.blue} bg={C.blueBg}/>
        <Stat label="Occupied Beds" value={occupiedBeds} color={C.orange} bg={C.orangeBg}/>
        <Stat label="Monthly Collection" value={money(collected)} color={C.green} bg={C.greenBg}/>
        <Stat label="Outstanding Fees" value={money(outstanding)} color={C.red} bg={C.redBg}/>
      </View>

      <Panel>
        <Text style={{fontWeight:'900',color:C.navy}}>
          FLOOR-WISE BED OCCUPANCY
        </Text>

        {[1,2,3,4].map(f=>{
          const floorRooms=rooms.filter(r=>r.floor===f);
          const cap=floorRooms.reduce((n,r)=>n+r.capacity,0);
          const occ=active.filter(s=>s.room.startsWith(String(f))).length;
          const pct=cap?Math.min(100,occ/cap*100):0;

          return (
            <View key={f} style={{marginTop:14}}>
              <View style={{
                flexDirection:'row',
                justifyContent:'space-between'
              }}>
                <Text style={{fontWeight:'800',color:C.text,fontSize:11}}>
                  Floor {f}
                </Text>
                <Text style={{color:C.muted,fontSize:11}}>
                  {occ} / {cap} beds
                </Text>
              </View>
              <View style={{
                height:12,
                backgroundColor:C.border,
                borderRadius:8,
                overflow:'hidden',
                marginTop:6
              }}>
                <View style={{
                  height:12,
                  width:`${pct}%`,
                  backgroundColor:C.green,
                  borderRadius:8
                }}/>
              </View>
            </View>
          );
        })}
      </Panel>

      <Panel>
        <Text style={{
          fontWeight:'900',color:C.navy,marginBottom:8
        }}>FINANCIAL SUMMARY</Text>
        <Row label="Collected this month" value={money(collected)} color={C.green}/>
        <Row label="Outstanding fees" value={money(outstanding)} color={C.red}/>
        <Row label="Paid students" value={active.filter(s=>paymentStatus(s)==='Paid').length}/>
        <Row label="Partial payments" value={active.filter(s=>paymentStatus(s)==='Partial').length}/>
        <Row label="Unpaid / overdue" value={active.filter(s=>['Unpaid','Overdue'].includes(paymentStatus(s))).length}/>
        <Row label="Pending bookings" value={bookings.filter(b=>b.status==='Pending').length}/>
        <Row label="Upcoming departure notices" value={departures.filter(d=>d.status!=='Completed').length}/>
      </Panel>
    </>
  );

  const morePage=()=>(
    <>
      <Heading
        title="Management"
        subtitle="Choose a hostel management module."
      />

      {[
        ['Bookings','Bookings & Reservations','01',C.blue,C.blueBg],
        ['Departures','Departures','02',C.orange,C.orangeBg],
        ['Fees','Fees & Payments','03',C.green,C.greenBg],
        ['Facilities','Hostel Facilities','04',C.purple,C.purpleBg],
        ['Reports','Reports & Overview','05',C.navy2,C.slateBg]
      ].map(([key,title,num,color,bg])=>(
        <TouchableOpacity
          key={key}
          activeOpacity={0.8}
          onPress={()=>nav(key)}
          style={{
            backgroundColor:bg,
            borderRadius:13,
            padding:17,
            marginBottom:11,
            borderLeftWidth:5,
            borderLeftColor:color,
            flexDirection:'row',
            alignItems:'center'
          }}
        >
          <Text style={{
            fontSize:17,
            color,
            fontWeight:'900',
            width:43
          }}>{num}</Text>

          <View style={{flex:1}}>
            <Text style={{
              fontWeight:'900',color:C.navy,fontSize:13
            }}>{title}</Text>
            <Text style={{
              fontSize:10,color:C.muted,marginTop:4
            }}>Open module</Text>
          </View>

          <Text style={{
            fontSize:12,color:color,fontWeight:'900'
          }}>OPEN</Text>
        </TouchableOpacity>
      ))}
    </>
  );

  const facilitiesPage=()=>(
    <>
      <Heading
        title="Hostel Facilities"
        subtitle="Facilities available at Imperial Boys Hostel."
      />
      <Panel>
        {FACILITIES.map(x=>(
          <Row key={x} label={x} value="Available" color={C.green}/>
        ))}
        <Row label="Mess service" value="Not available" color={C.red}/>
      </Panel>
    </>
  );

  const page=selectedRoom
    ?roomDetails()
    :selectedStudent
      ?studentDetails()
      :({
        Dashboard:dashboard,
        Rooms:roomsPage,
        Students:studentsPage,
        More:morePage,
        Bookings:bookingsPage,
        Departures:departuresPage,
        Fees:feesPage,
        Reports:reportsPage,
        Facilities:facilitiesPage
      }[screen]||dashboard)();

  const mainMenu=[
    ['Dashboard','Home'],
    ['Rooms','Rooms'],
    ['Students','Students'],
    ['More','More']
  ];

  const moreActive=screen==='More'||
    ['Bookings','Departures','Fees','Facilities','Reports'].includes(screen);

  if(!ready){
    return (
      <View style={{
        flex:1,backgroundColor:C.navy,
        alignItems:'center',justifyContent:'center'
      }}>
        <Text style={{
          color:C.white,fontSize:18,fontWeight:'900'
        }}>IMPERIAL BOYS HOSTEL</Text>
        <Text style={{color:C.gold,marginTop:10}}>
          Loading saved records...
        </Text>
      </View>
    );
  }

  return (
    <View style={{flex:1,backgroundColor:C.navy}}>
      <StatusBar
        backgroundColor={C.navy}
        barStyle="light-content"
        translucent
      />

      {/* HEADER */}
      <View style={{
        backgroundColor:C.navy,
        paddingTop:Platform.OS==='android'
          ?(StatusBar.currentHeight||24)+12:18,
        paddingBottom:15,
        paddingHorizontal:pad
      }}>
        <View style={{
          width:'100%',maxWidth,
          alignSelf:'center',
          flexDirection:'row',
          justifyContent:'space-between',
          alignItems:'center'
        }}>
          <View>
            <Text style={{
              fontSize:width<380?17:20,
              fontWeight:'900',
              color:C.white
            }}>
              IMPERIAL BOYS HOSTEL
            </Text>
            <Text style={{
              fontSize:9,
              color:'#C5D2DE',
              letterSpacing:1.3,
              marginTop:4
            }}>
              HOSTEL MANAGEMENT SYSTEM
            </Text>
          </View>

          <View style={{
            backgroundColor:C.gold,
            paddingHorizontal:13,
            paddingVertical:9,
            borderRadius:8
          }}>
            <Text style={{
              color:C.navy,fontSize:10,fontWeight:'900'
            }}>ADMIN</Text>
          </View>
        </View>
      </View>

      {/* CONTENT */}
      <View style={{flex:1,backgroundColor:C.bg}}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal:pad,
            paddingTop:20,
            paddingBottom:28,
            alignItems:'center'
          }}
        >
          <View style={{width:'100%',maxWidth}}>
            {!selectedRoom&&!selectedStudent&&
              ['Bookings','Departures','Fees','Facilities','Reports'].includes(screen)&&(
                <Btn
                  title="BACK TO MANAGEMENT"
                  color={C.navy}
                  onPress={()=>nav('More')}
                />
              )}

            {page}
          </View>
        </ScrollView>
      </View>

      {/* CLEAN BOTTOM NAVIGATION */}
      {!selectedRoom&&!selectedStudent&&(
        <View style={{
          backgroundColor:C.navy,
          borderTopWidth:1,
          borderTopColor:C.navy2,
          paddingTop:9,
          paddingBottom:Platform.OS==='android'?9:6
        }}>
          <View style={{
            width:'100%',
            maxWidth,
            alignSelf:'center',
            flexDirection:'row',
            justifyContent:'space-around'
          }}>
            {mainMenu.map(([key,label])=>{
              const selected=key==='More'?moreActive:screen===key;

              return (
                <TouchableOpacity
                  key={key}
                  onPress={()=>nav(key)}
                  style={{
                    flex:1,
                    alignItems:'center',
                    paddingVertical:7
                  }}
                >
                  <Text style={{
                    fontSize:12,
                    color:selected?C.gold:'#C5D2DE',
                    fontWeight:selected?'900':'600'
                  }}>
                    {label}
                  </Text>

                  <View style={{
                    width:selected?25:0,
                    height:3,
                    borderRadius:3,
                    backgroundColor:C.gold,
                    marginTop:6
                  }}/>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      )}
    </View>
  );
}